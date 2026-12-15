using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Interface.Email;
using UrbanStep.Application.Payment.Factory.Creator;
using UrbanStep.Application.Payment.Model;
using UrbanStep.Application.UseCaseDTO.EmailDTO;
using UrbanStep.Application.UseCaseDTO.OrderDTO.CheckoutCod;
using UrbanStep.Application.Usecase.Voucher_UC;
using UrbanStep.Domain.Entity.EAccount;
using UrbanStep.Domain.Entity.ECart;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EPayment;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EVariant;
using UrbanStep.Domain.Entity.EVoucher;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Usecase.Order_UC
{
    public sealed class CheckoutCodUc
    {
        private static readonly HttpClient VnPayPreflightHttpClient = CreateVnPayPreflightHttpClient();

        private readonly IRepository<Account, int> _accountRepo;
        private readonly IRepository<Role, int> _roleRepo;
        private readonly IRepository<Cart, int> _cartRepo;
        private readonly IRepository<CartItem, int> _cartItemRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly IRepository<PaymentMethod, int> _paymentMethodRepo;
        private readonly IRepository<ProductVariant, int> _productVariantRepo;
        private readonly IRepository<Order, int> _orderRepo;
        private readonly IRepository<CustomerVoucher, int> _customerVoucherRepo;
        private readonly IRepository<VoucherCampaign, int> _voucherCampaignRepo;
        private readonly IPaymentGatewayFactory _paymentGatewayFactory;
        private readonly ICurrentUser _currentUser;
        private readonly IUnitOfWorkApplication _uow;
        private readonly VoucherPolicy _voucherPolicy;
        private readonly IEmailSender _emailSender;

        public CheckoutCodUc(
            IRepository<Account, int> accountRepo,
            IRepository<Role, int> roleRepo,
            IRepository<Cart, int> cartRepo,
            IRepository<CartItem, int> cartItemRepo,
            IRepository<Customer, int> customerRepo,
            IRepository<PaymentMethod, int> paymentMethodRepo,
            IRepository<ProductVariant, int> productVariantRepo,
            IRepository<Order, int> orderRepo,
            IRepository<CustomerVoucher, int> customerVoucherRepo,
            IRepository<VoucherCampaign, int> voucherCampaignRepo,
            IPaymentGatewayFactory paymentGatewayFactory,
            ICurrentUser currentUser,
            IUnitOfWorkApplication uow,
            VoucherPolicy voucherPolicy,
            IEmailSender emailSender)
        {
            _accountRepo = accountRepo;
            _roleRepo = roleRepo;
            _cartRepo = cartRepo;
            _cartItemRepo = cartItemRepo;
            _customerRepo = customerRepo;
            _paymentMethodRepo = paymentMethodRepo;
            _productVariantRepo = productVariantRepo;
            _orderRepo = orderRepo;
            _customerVoucherRepo = customerVoucherRepo;
            _voucherCampaignRepo = voucherCampaignRepo;
            _paymentGatewayFactory = paymentGatewayFactory;
            _currentUser = currentUser;
            _uow = uow;
            _voucherPolicy = voucherPolicy;
            _emailSender = emailSender;
        }

        public async Task<CheckoutCodResultDTO> ExecuteAsync(
            CheckoutCodBodyDTO? body,
            HttpContext httpContext,
            CancellationToken ct = default)
        {
            var normalizedPaymentCode = NormalizePaymentCode(body?.PaymentCode);
            var isAuthenticated = httpContext?.User?.Identity?.IsAuthenticated == true && _currentUser.UserId > 0;

            if (!isAuthenticated && !string.Equals(normalizedPaymentCode, "COD", StringComparison.OrdinalIgnoreCase))
            {
                throw new NotSupportedException("Khach vang lai hien chi ho tro thanh toan COD.");
            }

            if (!isAuthenticated && body?.CustomerVoucherId is not null)
            {
                throw new ArgumentException("Khach vang lai khong the ap dung voucher thanh vien.");
            }

            await _uow.BeginTransactionAsync(ct);
            try
            {
                var customer = isAuthenticated
                    ? await ResolveAuthenticatedCustomerAsync(_currentUser.UserId, ct)
                    : await ResolveGuestCustomerAsync(body, ct);

                var paymentMethod = await _paymentMethodRepo.Query(asNoTracking: true)
                    .FirstOrDefaultAsync(p => p.Code == normalizedPaymentCode && p.IsActive, ct);
                if (paymentMethod is null)
                {
                    throw new InvalidOperationException($"Phuong thuc thanh toan '{normalizedPaymentCode}' khong kha dung.");
                }

                var checkoutItems = isAuthenticated
                    ? await LoadAuthenticatedCheckoutItemsAsync(_currentUser.UserId, ct)
                    : await BuildGuestCheckoutItemsAsync(body?.GuestItems, ct);

                if (checkoutItems.Count == 0)
                {
                    throw new ArgumentException("Khong co san pham duoc chon de thanh toan.");
                }

                var requestedQtyByVariant = checkoutItems
                    .GroupBy(i => i.ProductVariantId)
                    .ToDictionary(g => g.Key, g => g.Sum(x => x.Quantity));

                var subtotal = checkoutItems.Sum(i => i.UnitPrice * i.Quantity);
                decimal discountTotal = 0m;
                const decimal shippingFee = 0m;
                CustomerVoucher? selectedVoucher = null;
                VoucherCampaign? selectedCampaign = null;

                if (isAuthenticated && body?.CustomerVoucherId is int customerVoucherId)
                {
                    selectedVoucher = await _customerVoucherRepo.Query(asNoTracking: false)
                        .FirstOrDefaultAsync(x => x.CustomerVoucherId == customerVoucherId, ct)
                        ?? throw new KeyNotFoundException($"Khong tim thay voucher cua khach hang '{customerVoucherId}'.");

                    selectedCampaign = await _voucherCampaignRepo.Query(asNoTracking: true)
                        .FirstOrDefaultAsync(x => x.VoucherCampaignId == selectedVoucher.VoucherCampaignId, ct)
                        ?? throw new KeyNotFoundException($"Khong tim thay voucher campaign '{selectedVoucher.VoucherCampaignId}'.");

                    _voucherPolicy.EnsureVoucherCanApply(selectedVoucher, selectedCampaign, customer.CustomerID, subtotal, DateTime.UtcNow);
                    discountTotal = _voucherPolicy.CalculateDiscount(selectedCampaign, subtotal);
                }

                var order = Order.Create(
                    DateTime.UtcNow,
                    customer.CustomerID,
                    paymentMethod.PaymentID,
                    OrderStatus.ChoXacNhan,
                    body?.OrderNote,
                    subtotal,
                    discountTotal,
                    shippingFee);
                order.CustomerVoucherId = selectedVoucher?.CustomerVoucherId;

                foreach (var item in checkoutItems)
                {
                    var detail = OrderDetail.Create(
                        0,
                        item.ProductId,
                        item.ProductVariantId,
                        item.OptionalValueId ?? 0,
                        item.Quantity,
                        item.UnitPrice,
                        0m,
                        item.Sku,
                        item.Name,
                        item.OptionSummary,
                        item.ImageUrl);

                    order.Details.Add(detail);
                }

                foreach (var pair in requestedQtyByVariant)
                {
                    var variantId = pair.Key;
                    var requestedQty = pair.Value;

                    var affectedRows = await _productVariantRepo.Query(asNoTracking: false)
                        .Where(v => v.Id == variantId && v.Quantity >= requestedQty)
                        .ExecuteUpdateAsync(
                            s => s.SetProperty(v => v.Quantity, v => v.Quantity - requestedQty),
                            ct);

                    if (affectedRows == 0)
                    {
                        var latest = await _productVariantRepo.Query(asNoTracking: true)
                            .Where(v => v.Id == variantId)
                            .Select(v => new { v.Id, v.SKU, v.Quantity })
                            .FirstOrDefaultAsync(ct);

                        throw new InvalidOperationException(
                            $"Bien the '{latest?.SKU ?? $"VAR-{variantId}"}' chi con {latest?.Quantity ?? 0}, khong du cho so luong {requestedQty}.");
                    }
                }

                await _orderRepo.AddAsync(order, ct);

                if (selectedVoucher is not null)
                {
                    selectedVoucher.Status = CustomerVoucherStatus.Used;
                    selectedVoucher.UsedAtUtc = DateTime.UtcNow;
                    _customerVoucherRepo.Update(selectedVoucher);
                }

                if (isAuthenticated)
                {
                    await ClearSelectedCartItemsAsync(_currentUser.UserId, checkoutItems, ct);
                }

                await _uow.SaveChangesAsync(ct);

                var adapter = _paymentGatewayFactory.Get(normalizedPaymentCode);
                var txnRef = BuildTxnRef(order.OrderID);
                var paymentInit = await adapter.CreatePaymentAsync(
                    new PaymentGatewayInitRequest
                    {
                        PaymentCode = normalizedPaymentCode,
                        TxnRef = txnRef,
                        Amount = order.GrandTotal,
                        OrderId = order.OrderID,
                        OrderDescription = $"Thanh toan don hang #{order.OrderID}",
                        OrderType = "other"
                    },
                    httpContext,
                    ct);

                await EnsureVnPayUrlAcceptedAsync(normalizedPaymentCode, paymentInit.RedirectUrl, ct);

                await _uow.CommitAsync(ct);
                await SendOrderCreatedEmailAsync(order, customer, checkoutItems, normalizedPaymentCode, body?.GuestEmail, ct);

                return new CheckoutCodResultDTO
                {
                    OrderId = order.OrderID,
                    PaymentCode = normalizedPaymentCode,
                    GrandTotal = order.GrandTotal,
                    RequiresRedirect = paymentInit.RequiresRedirect,
                    RedirectUrl = paymentInit.RedirectUrl,
                    TxnRef = paymentInit.TxnRef,
                    Message = paymentInit.Message
                };
            }
            catch
            {
                await _uow.RollbackAsync(ct);
                throw;
            }
        }

        private async Task<Customer> ResolveAuthenticatedCustomerAsync(int userId, CancellationToken ct)
        {
            var customer = await _customerRepo.Query(asNoTracking: false)
                .FirstOrDefaultAsync(c => c.IDAccount == userId, ct);

            return customer ?? throw new KeyNotFoundException("Khong tim thay thong tin khach hang.");
        }

        private async Task<Customer> ResolveGuestCustomerAsync(CheckoutCodBodyDTO? body, CancellationToken ct)
        {
            var guestName = (body?.GuestName ?? string.Empty).Trim();
            var guestPhone = (body?.GuestPhone ?? string.Empty).Trim();
            var guestAddress = (body?.GuestAddress ?? string.Empty).Trim();
            var guestEmail = NormalizeEmail(body?.GuestEmail);
            var guestAddressLine2 = string.IsNullOrWhiteSpace(body?.GuestAddressLine2)
                ? null
                : body!.GuestAddressLine2!.Trim();

            if (string.IsNullOrWhiteSpace(guestName))
                throw new ArgumentException("Khach vang lai can nhap ho va ten.");
            if (string.IsNullOrWhiteSpace(guestPhone))
                throw new ArgumentException("Khach vang lai can nhap so dien thoai.");
            if (guestPhone.Count(char.IsDigit) < 9)
                throw new ArgumentException("So dien thoai giao hang khong hop le.");
            if (string.IsNullOrWhiteSpace(guestAddress))
                throw new ArgumentException("Khach vang lai can nhap dia chi giao hang.");

            var existingCustomer = await _customerRepo.Query(asNoTracking: false)
                .FirstOrDefaultAsync(x => x.sdt == guestPhone, ct);

            if (existingCustomer is not null)
            {
                existingCustomer.Name = guestName;
                existingCustomer.sdt = guestPhone;
                existingCustomer.address = guestAddress;
                existingCustomer.AddressLine2 = guestAddressLine2;
                _customerRepo.Update(existingCustomer);

                if (!string.IsNullOrWhiteSpace(guestEmail))
                {
                    var existingAccount = await _accountRepo.GetByIdAsync(existingCustomer.IDAccount, ct);
                    if (existingAccount is not null && string.IsNullOrWhiteSpace(existingAccount.Email))
                    {
                        existingAccount.Email = guestEmail;
                        _accountRepo.Update(existingAccount);
                    }
                }

                return existingCustomer;
            }

            Account? account = null;
            if (!string.IsNullOrWhiteSpace(guestEmail))
            {
                account = await _accountRepo.Query(asNoTracking: false)
                    .Include(x => x.Customer)
                    .FirstOrDefaultAsync(x => x.Email == guestEmail, ct);
            }

            if (account?.Customer is not null)
            {
                account.Customer.Name = guestName;
                account.Customer.sdt = guestPhone;
                account.Customer.address = guestAddress;
                account.Customer.AddressLine2 = guestAddressLine2;
                _customerRepo.Update(account.Customer);
                return account.Customer;
            }

            if (account is null)
            {
                var customerRole = await _roleRepo.Query(asNoTracking: true)
                    .FirstOrDefaultAsync(
                        x => x.IDRole == (int)RoleName.Customer || x.TenRole == nameof(RoleName.Customer),
                        ct)
                    ?? throw new KeyNotFoundException("Khong tim thay role Customer.");

                account = new Account
                {
                    Email = guestEmail,
                    IDRole = customerRole.IDRole
                };

                await _accountRepo.AddAsync(account, ct);
                await _uow.SaveChangesAsync(ct);
            }

            var customer = Customer.create(
                img: null,
                name: guestName,
                description: "Guest checkout",
                address: guestAddress,
                sdt: guestPhone,
                date: DateTime.UtcNow,
                idAccount: account.IDAccount,
                addressLine2: guestAddressLine2);

            await _customerRepo.AddAsync(customer, ct);
            await _uow.SaveChangesAsync(ct);
            return customer;
        }

        private async Task<List<CheckoutLine>> LoadAuthenticatedCheckoutItemsAsync(int userId, CancellationToken ct)
        {
            var cart = await _cartRepo.Query(asNoTracking: false)
                .Include(c => c.Items)
                .FirstOrDefaultAsync(c => c.UserID == userId && c.Status == 0, ct);

            var selectedItems = (cart?.Items ?? Enumerable.Empty<CartItem>())
                .Where(i => i.IsSelected)
                .ToList();

            if (selectedItems.Count == 0)
            {
                return new List<CheckoutLine>();
            }

            if (selectedItems.Any(i => i.ProductVariantID is null || i.Quantity <= 0))
            {
                throw new ArgumentException("Du lieu gio hang khong hop le de tao don hang.");
            }

            var variantIds = selectedItems
                .Select(i => i.ProductVariantID!.Value)
                .Distinct()
                .ToList();

            var variantMap = await _productVariantRepo.Query(asNoTracking: true)
                .Where(v => variantIds.Contains(v.Id))
                .Select(v => new { v.Id, v.ProductId, v.SKU })
                .ToDictionaryAsync(v => v.Id, ct);

            if (variantMap.Count != variantIds.Count)
            {
                throw new ArgumentException("Mot so bien the san pham trong gio hang khong ton tai.");
            }

            return selectedItems.Select(item =>
            {
                var variant = variantMap[item.ProductVariantID!.Value];
                return new CheckoutLine
                {
                    CartItemId = item.ID,
                    ProductId = variant.ProductId,
                    ProductVariantId = item.ProductVariantID.Value,
                    OptionalValueId = item.OptionalValueID,
                    Quantity = item.Quantity,
                    UnitPrice = item.UnitPrice,
                    Name = item.Name,
                    OptionSummary = item.OptionSummary,
                    ImageUrl = item.ImageUrl,
                    Sku = variant.SKU ?? $"VAR-{variant.Id}"
                };
            }).ToList();
        }

        private async Task<List<CheckoutLine>> BuildGuestCheckoutItemsAsync(
            IEnumerable<CheckoutCodGuestItemDTO>? guestItems,
            CancellationToken ct)
        {
            var rows = (guestItems ?? Enumerable.Empty<CheckoutCodGuestItemDTO>())
                .Where(x => x is not null)
                .ToList();

            if (rows.Count == 0)
            {
                throw new ArgumentException("Khach vang lai chua chon san pham de thanh toan.");
            }

            var result = new List<CheckoutLine>(rows.Count);
            foreach (var row in rows)
            {
                if (row.ProductVariantId <= 0 || row.Quantity <= 0)
                {
                    throw new ArgumentException("Du lieu san pham khach vang lai khong hop le.");
                }

                result.Add(await BuildGuestCheckoutItemAsync(row, ct));
            }

            return result;
        }

        private async Task<CheckoutLine> BuildGuestCheckoutItemAsync(CheckoutCodGuestItemDTO row, CancellationToken ct)
        {
            var variant = await _productVariantRepo.Query(asNoTracking: true)
                .Include(v => v.Product)
                .Include(v => v.VariantPrices)
                .Include(v => v.VariantImages)
                .Include(v => v.VariantOptionValues)
                    .ThenInclude(link => link.OptionalValue)
                .FirstOrDefaultAsync(v => v.Id == row.ProductVariantId, ct);

            if (variant is null)
                throw new KeyNotFoundException($"Khong tim thay bien the san pham '{row.ProductVariantId}'.");
            if (variant.Quantity <= 0)
                throw new InvalidOperationException($"Bien the '{variant.SKU ?? $"VAR-{row.ProductVariantId}"}' da het hang.");

            int? selectedOptionalValueId = null;
            string selectedOptionLabel = string.Empty;
            if (row.OptionalValueId.HasValue)
            {
                if (row.OptionalValueId.Value <= 0)
                    throw new ArgumentException("OptionalValueId khong hop le.");

                selectedOptionalValueId = row.OptionalValueId.Value;
                var matchedOption = variant.VariantOptionValues?
                    .FirstOrDefault(link => link.OptionalValueId == selectedOptionalValueId.Value);

                if (matchedOption is null)
                {
                    throw new InvalidOperationException(
                        $"OptionalValueId={selectedOptionalValueId.Value} khong thuoc VariantId={row.ProductVariantId}.");
                }

                selectedOptionLabel = matchedOption.OptionalValue?.Value?.Trim()
                    ?? $"Option #{selectedOptionalValueId.Value}";
            }

            var now = DateTime.UtcNow;
            var selectedPrice = PickPrice(variant.VariantPrices, selectedOptionalValueId, now);
            var unitPrice = selectedPrice is null
                ? 0m
                : Math.Max(0m, selectedPrice.Price - selectedPrice.DiscountPrice);
            var imageUrl = PickImageUrl(variant.VariantImages, selectedOptionalValueId);
            var optionSummary = BuildOptionSummary(variant.VariantName ?? string.Empty, selectedOptionLabel);

            return new CheckoutLine
            {
                ProductId = variant.ProductId,
                ProductVariantId = row.ProductVariantId,
                OptionalValueId = selectedOptionalValueId,
                Quantity = row.Quantity,
                UnitPrice = unitPrice,
                Name = variant.Product?.ProductName ?? variant.VariantName ?? $"Variant #{row.ProductVariantId}",
                OptionSummary = optionSummary,
                ImageUrl = imageUrl,
                Sku = variant.SKU ?? $"VAR-{row.ProductVariantId}"
            };
        }

        private async Task ClearSelectedCartItemsAsync(int userId, IEnumerable<CheckoutLine> checkoutItems, CancellationToken ct)
        {
            var cart = await _cartRepo.Query(asNoTracking: false)
                .Include(c => c.Items)
                .FirstOrDefaultAsync(c => c.UserID == userId && c.Status == 0, ct);

            if (cart is null)
            {
                return;
            }

            var cartItemIds = checkoutItems
                .Where(x => x.CartItemId.HasValue)
                .Select(x => x.CartItemId!.Value)
                .ToHashSet();

            var selectedCartItems = cart.Items
                .Where(x => cartItemIds.Contains(x.ID))
                .ToList();

            foreach (var item in selectedCartItems)
            {
                _cartItemRepo.Remove(item);
            }

            var currentSelected = cart.Items.Where(i => i.IsSelected && !cartItemIds.Contains(i.ID));
            cart.Subtotal = currentSelected.Sum(i => i.UnitPrice * i.Quantity);
            cart.DiscountTotal = 0m;
            cart.ShippingFee = 0m;
            cart.RecalculateTotals();
            _cartRepo.Update(cart);
        }

        private static string NormalizePaymentCode(string? paymentCode)
            => string.IsNullOrWhiteSpace(paymentCode)
                ? "COD"
                : paymentCode.Trim().ToUpperInvariant();

        private static string? NormalizeEmail(string? email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return null;

            return email.Trim().ToLowerInvariant();
        }

        private async Task SendOrderCreatedEmailAsync(
            Order order,
            Customer customer,
            IEnumerable<CheckoutLine> checkoutItems,
            string paymentCode,
            string? guestEmail,
            CancellationToken ct)
        {
            var email = NormalizeEmail(guestEmail);
            if (string.IsNullOrWhiteSpace(email) && customer.IDAccount > 0)
            {
                email = await _accountRepo.Query(asNoTracking: true)
                    .Where(x => x.IDAccount == customer.IDAccount)
                    .Select(x => x.Email)
                    .FirstOrDefaultAsync(ct);
            }

            if (string.IsNullOrWhiteSpace(email))
                return;

            var safeName = System.Net.WebUtility.HtmlEncode(customer.Name);
            var paymentText = string.Equals(paymentCode, "VNPAY", StringComparison.OrdinalIgnoreCase)
                ? "Don hang da duoc tao va dang cho thanh toan VNPAY."
                : "Don hang da duoc tao thanh cong voi phuong thuc thanh toan khi nhan hang.";

            var rows = string.Join("", checkoutItems.Select(item =>
                $@"<tr>
                    <td style=""padding:8px;border-bottom:1px solid #e5e7eb"">{System.Net.WebUtility.HtmlEncode(item.Name)}</td>
                    <td style=""padding:8px;border-bottom:1px solid #e5e7eb"">{System.Net.WebUtility.HtmlEncode(item.OptionSummary)}</td>
                    <td style=""padding:8px;border-bottom:1px solid #e5e7eb;text-align:center"">{item.Quantity}</td>
                    <td style=""padding:8px;border-bottom:1px solid #e5e7eb;text-align:right"">{item.UnitPrice:N0}d</td>
                </tr>"));

            var body = $@"
                <p>Xin chao {safeName},</p>
                <p>Paceward da tiep nhan don hang <strong>#{order.OrderID}</strong> cua ban.</p>
                <p>{paymentText}</p>
                <table style=""border-collapse:collapse;width:100%;margin-top:12px"">
                    <thead>
                        <tr>
                            <th style=""padding:8px;text-align:left"">San pham</th>
                            <th style=""padding:8px;text-align:left"">Phan loai</th>
                            <th style=""padding:8px;text-align:center"">SL</th>
                            <th style=""padding:8px;text-align:right"">Don gia</th>
                        </tr>
                    </thead>
                    <tbody>{rows}</tbody>
                </table>
                <p style=""margin-top:12px"">Tong thanh toan: <strong>{order.GrandTotal:N0}d</strong></p>
                <p>Ban co the vao muc Don hang cua toi hoac Tra cuu don hang de theo doi trang thai.</p>";

            try
            {
                await _emailSender.SendAsync(new EmailMessage(
                    To: email,
                    Subject: $"Paceward - Da tiep nhan don hang #{order.OrderID}",
                    Body: body), ct);
            }
            catch
            {
                // Email failure must not block a successfully committed order.
            }
        }

        private static string BuildTxnRef(int orderId)
            => $"ORD{orderId}-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}";

        private static HttpClient CreateVnPayPreflightHttpClient()
        {
            var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false })
            {
                Timeout = TimeSpan.FromSeconds(10)
            };

            client.DefaultRequestHeaders.UserAgent.ParseAdd(
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36");

            return client;
        }

        private static async Task EnsureVnPayUrlAcceptedAsync(
            string paymentCode,
            string? redirectUrl,
            CancellationToken ct)
        {
            if (!string.Equals(paymentCode, "VNPAY", StringComparison.OrdinalIgnoreCase))
                return;

            if (string.IsNullOrWhiteSpace(redirectUrl))
                throw new InvalidOperationException("VNPAY khong tra ve URL thanh toan.");

            using var request = new HttpRequestMessage(HttpMethod.Get, redirectUrl);
            using var response = await VnPayPreflightHttpClient.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, ct);

            var location = response.Headers.Location?.ToString() ?? string.Empty;
            if (location.Contains("/Payment/Error.html", StringComparison.OrdinalIgnoreCase) ||
                location.Contains("code=70", StringComparison.OrdinalIgnoreCase))
            {
                throw new InvalidOperationException(
                    "VNPAY tu choi URL thanh toan (sai chu ky). Don hang da duoc rollback, vui long kiem tra TmnCode/HashSecret/ReturnUrl.");
            }
        }

        private static VariantPrice? PickPrice(IEnumerable<VariantPrice>? source, int? optionalValueId, DateTime now)
        {
            var rows = source?.ToList() ?? new List<VariantPrice>();
            if (rows.Count == 0) return null;

            var activeRows = rows.Where(row =>
                row.Status == PriceStatus.Active &&
                (!row.ValidFrom.HasValue || row.ValidFrom.Value <= now) &&
                (!row.ValidTo.HasValue || row.ValidTo.Value >= now));

            var selectedActive = PickPreferredPrice(activeRows, optionalValueId);
            if (selectedActive is not null) return selectedActive;

            return PickPreferredPrice(rows, optionalValueId);
        }

        private static VariantPrice? PickPreferredPrice(IEnumerable<VariantPrice> source, int? optionalValueId)
        {
            if (optionalValueId.HasValue)
            {
                return source
                    .Where(row => row.OptionalValueId == optionalValueId.Value || !row.OptionalValueId.HasValue)
                    .OrderByDescending(row => row.OptionalValueId == optionalValueId.Value)
                    .ThenByDescending(row => row.ValidFrom ?? DateTime.MinValue)
                    .ThenByDescending(row => row.Id)
                    .FirstOrDefault();
            }

            var basePrice = source
                .Where(row => !row.OptionalValueId.HasValue)
                .OrderByDescending(row => row.ValidFrom ?? DateTime.MinValue)
                .ThenByDescending(row => row.Id)
                .FirstOrDefault();

            if (basePrice is not null) return basePrice;

            return source
                .OrderByDescending(row => row.ValidFrom ?? DateTime.MinValue)
                .ThenByDescending(row => row.Id)
                .FirstOrDefault();
        }

        private static string PickImageUrl(IEnumerable<VariantImage>? source, int? optionalValueId)
        {
            var rows = source?.ToList() ?? new List<VariantImage>();
            if (rows.Count == 0) return string.Empty;

            VariantImage? selectedImage = null;
            if (optionalValueId.HasValue)
            {
                selectedImage = rows
                    .Where(row => row.OptionalValueId == optionalValueId.Value)
                    .OrderBy(row => row.SortOrder)
                    .ThenBy(row => row.Id)
                    .FirstOrDefault();
            }

            selectedImage ??= rows
                .Where(row => !row.OptionalValueId.HasValue)
                .OrderBy(row => row.SortOrder)
                .ThenBy(row => row.Id)
                .FirstOrDefault();

            selectedImage ??= rows
                .OrderBy(row => row.SortOrder)
                .ThenBy(row => row.Id)
                .FirstOrDefault();

            if (selectedImage is null) return string.Empty;
            if (!string.IsNullOrWhiteSpace(selectedImage.Url)) return selectedImage.Url;
            return selectedImage.Path ?? string.Empty;
        }

        private static string BuildOptionSummary(string variantName, string optionLabel)
        {
            var trimmedVariantName = (variantName ?? string.Empty).Trim();
            var trimmedOptionLabel = (optionLabel ?? string.Empty).Trim();

            if (string.IsNullOrWhiteSpace(trimmedOptionLabel))
                return trimmedVariantName;
            if (string.IsNullOrWhiteSpace(trimmedVariantName))
                return trimmedOptionLabel;
            return $"{trimmedVariantName} - {trimmedOptionLabel}";
        }

        private sealed class CheckoutLine
        {
            public int? CartItemId { get; set; }
            public long ProductId { get; set; }
            public int ProductVariantId { get; set; }
            public int? OptionalValueId { get; set; }
            public int Quantity { get; set; }
            public decimal UnitPrice { get; set; }
            public string Name { get; set; } = string.Empty;
            public string OptionSummary { get; set; } = string.Empty;
            public string ImageUrl { get; set; } = string.Empty;
            public string Sku { get; set; } = string.Empty;
        }
    }
}
