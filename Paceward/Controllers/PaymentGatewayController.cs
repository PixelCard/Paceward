using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Interface.Email;
using UrbanStep.Application.Payment.Factory.Creator;
using UrbanStep.Application.Payment.Model;
using UrbanStep.Application.UseCaseDTO.EmailDTO;
using UrbanStep.Application.UseCaseDTO.PaymentDTO;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EPayment;
using UrbanStep.Domain.Entity.E_Order;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.API.Controllers
{
    [ApiController]
    [Route("api/payment-gateway")]
    public sealed class PaymentGatewayController : ControllerBase
    {
        [HttpGet("providers")]
        public IActionResult GetProviders([FromServices] IPaymentGatewayFactory gatewayFactory)
        {
            return Ok(new
            {
                supportedCodes = gatewayFactory.GetSupportedCodes()
            });
        }


        [HttpPost("init")]
        public async Task<IActionResult> InitPayment(
            [FromServices] IPaymentGatewayFactory gatewayFactory,
            [FromBody] PaymentInitBody body,
            CancellationToken ct)
        {
            if (body is null)
                return BadRequest(new { message = "Request body is required." });

            if (string.IsNullOrWhiteSpace(body.PaymentCode))
                return BadRequest(new { message = "paymentCode is required." });

            try
            {
                var adapter = gatewayFactory.Get(body.PaymentCode);

                var result = await adapter.CreatePaymentAsync(
                    new PaymentGatewayInitRequest
                    {
                        PaymentCode = body.PaymentCode,
                        TxnRef = body.TxnRef,
                        Amount = body.Amount,
                        OrderId = body.OrderId,
                        OrderDescription = body.OrderDescription,
                        OrderType = body.OrderType
                    },
                    HttpContext,
                    ct);

                return Ok(result);
            }
            catch (NotSupportedException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = ex.Message });
            }
        }

        
        [HttpGet("vnpay-callback")]
        public async Task<IActionResult> VnPayCallback(
            [FromServices] IPaymentGatewayFactory gatewayFactory,
            [FromServices] IRepository<Order, int> orderRepo,
            [FromServices] IRepository<ProductVariant, int> variantRepo,
            [FromServices] IRepository<CustomerVoucher, int> customerVoucherRepo,
            [FromServices] IUnitOfWorkApplication uow,
            [FromServices] IEmailSender emailSender,
            CancellationToken ct)
        {
            try
            {
                var adapter = gatewayFactory.Get("VNPAY");
                var result = await adapter.HandleCallbackAsync(Request.Query, ct);
                var orderId = TryParseOrderId(result.OrderReference);

                if (result.Success && orderId > 0)
                {
                    await MarkVnPayPaidAsync(orderId, result.TransactionId, orderRepo, uow, emailSender, ct);
                    return Redirect($"/checkout/success?orderId={orderId}");
                }

                var failureReason = Uri.EscapeDataString(result.Message);
                if (orderId > 0)
                {
                    await CancelUnpaidVnPayOrderAsync(
                        orderId,
                        result.Message,
                        orderRepo,
                        variantRepo,
                        customerVoucherRepo,
                        uow,
                        ct);
                    await SendVnPayPaymentFailedEmailAsync(orderId, result.Message, orderRepo, emailSender, ct);
                    return Redirect($"/checkout/failure?orderId={orderId}&reason={failureReason}");
                }

                return Redirect($"/checkout/failure?reason={failureReason}");
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = ex.Message });
            }
        }

        [HttpGet("vnpay-ipn")]
        public async Task<IActionResult> VnPayIpn(
            [FromServices] IPaymentGatewayFactory gatewayFactory,
            [FromServices] IRepository<Order, int> orderRepo,
            [FromServices] IRepository<ProductVariant, int> variantRepo,
            [FromServices] IRepository<CustomerVoucher, int> customerVoucherRepo,
            [FromServices] IUnitOfWorkApplication uow,
            [FromServices] IEmailSender emailSender,
            CancellationToken ct)
        {
            try
            {
                var adapter = gatewayFactory.Get("VNPAY");
                var result = await adapter.HandleCallbackAsync(Request.Query, ct);
                var orderId = TryParseOrderId(result.OrderReference);
                if (orderId <= 0)
                {
                    return Ok(new { RspCode = "01", Message = "Order not found" });
                }

                if (!result.Success)
                {
                    await CancelUnpaidVnPayOrderAsync(
                        orderId,
                        result.Message,
                        orderRepo,
                        variantRepo,
                        customerVoucherRepo,
                        uow,
                        ct);
                    await SendVnPayPaymentFailedEmailAsync(orderId, result.Message, orderRepo, emailSender, ct);
                    return Ok(new { RspCode = "97", Message = "Invalid signature or payment failed" });
                }

                var applyResult = await MarkVnPayPaidAsync(orderId, result.TransactionId, orderRepo, uow, emailSender, ct);
                return applyResult switch
                {
                    VnPayApplyResult.Confirmed => Ok(new { RspCode = "00", Message = "Confirm Success" }),
                    VnPayApplyResult.AlreadyConfirmed => Ok(new { RspCode = "02", Message = "Order already confirmed" }),
                    _ => Ok(new { RspCode = "01", Message = "Order not found" })
                };
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = ex.Message });
            }
        }

        private static int TryParseOrderId(string? orderReference)
        {
            var raw = string.IsNullOrWhiteSpace(orderReference) ? string.Empty : orderReference.Trim();
            if (string.IsNullOrWhiteSpace(raw))
            {
                return 0;
            }

            if (raw.StartsWith("ORD", StringComparison.OrdinalIgnoreCase))
            {
                raw = raw[3..];
            }

            var dashIndex = raw.IndexOf('-', StringComparison.Ordinal);
            if (dashIndex >= 0)
            {
                raw = raw[..dashIndex];
            }

            return int.TryParse(raw, out var orderId) && orderId > 0 ? orderId : 0;
        }

        private static async Task<VnPayApplyResult> MarkVnPayPaidAsync(
            int orderId,
            string? transactionId,
            IRepository<Order, int> orderRepo,
            IUnitOfWorkApplication uow,
            IEmailSender emailSender,
            CancellationToken ct)
        {
            var order = await orderRepo.Query(asNoTracking: false)
                .Include(x => x.Payment)
                .Include(x => x.Customer)
                    .ThenInclude(x => x.Account)
                .FirstOrDefaultAsync(x => x.OrderID == orderId, ct);

            if (order is null)
            {
                return VnPayApplyResult.NotFound;
            }

            if (!string.Equals(order.Payment?.Code, "VNPAY", StringComparison.OrdinalIgnoreCase))
            {
                return VnPayApplyResult.NotFound;
            }

            if (order.PaymentStatus == PaymentStatus.DaThanhToan)
            {
                return VnPayApplyResult.AlreadyConfirmed;
            }

            order.PaymentStatus = PaymentStatus.DaThanhToan;

            var stamp = DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss");
            var note = $"[{stamp}] VNPAY confirmed. TransactionId: {transactionId ?? "N/A"}";
            order.OrderNote = string.IsNullOrWhiteSpace(order.OrderNote)
                ? note
                : $"{order.OrderNote}\n{note}";

            orderRepo.Update(order);
            await uow.SaveChangesAsync(ct);
            await SendVnPayPaymentSuccessEmailAsync(order, emailSender, ct);

            return VnPayApplyResult.Confirmed;
        }

        private static async Task CancelUnpaidVnPayOrderAsync(
            int orderId,
            string reason,
            IRepository<Order, int> orderRepo,
            IRepository<ProductVariant, int> variantRepo,
            IRepository<CustomerVoucher, int> customerVoucherRepo,
            IUnitOfWorkApplication uow,
            CancellationToken ct)
        {
            await uow.BeginTransactionAsync(ct);
            try
            {
                var order = await orderRepo.Query(asNoTracking: false)
                    .Include(x => x.Payment)
                    .Include(x => x.Details)
                    .FirstOrDefaultAsync(x => x.OrderID == orderId, ct);

                if (order is null ||
                    !string.Equals(order.Payment?.Code, "VNPAY", StringComparison.OrdinalIgnoreCase) ||
                    order.PaymentStatus == PaymentStatus.DaThanhToan ||
                    order.OrderStatus == OrderStatus.DaHuy)
                {
                    await uow.RollbackAsync(ct);
                    return;
                }

                if (order.OrderStatus != OrderStatus.ChoXacNhan)
                {
                    await uow.RollbackAsync(ct);
                    return;
                }

                order.OrderStatus = OrderStatus.DaHuy;
                order.PaymentStatus = PaymentStatus.ChuaThanhToan;

                var stamp = DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss");
                var note = $"[{stamp}] VNPAY payment failed. Auto cancelled. Reason: {reason}";
                order.OrderNote = string.IsNullOrWhiteSpace(order.OrderNote)
                    ? note
                    : $"{order.OrderNote}\n{note}";

                var restockByVariant = order.Details
                    .Where(x => x.ProductVariantID > 0 && x.Quantity > 0)
                    .GroupBy(x => x.ProductVariantID)
                    .ToDictionary(g => g.Key, g => g.Sum(x => x.Quantity));

                if (restockByVariant.Count > 0)
                {
                    var variantIds = restockByVariant.Keys.ToList();
                    var variantMap = await variantRepo.Query(asNoTracking: false)
                        .Where(x => variantIds.Contains(x.Id))
                        .ToDictionaryAsync(x => x.Id, ct);

                    foreach (var pair in restockByVariant)
                    {
                        if (!variantMap.TryGetValue(pair.Key, out var variant))
                        {
                            throw new KeyNotFoundException($"Product variant '{pair.Key}' not found while rolling back failed VNPAY order.");
                        }

                        variant.Quantity += pair.Value;
                        variantRepo.Update(variant);
                    }
                }

                if (order.CustomerVoucherId.HasValue)
                {
                    var voucher = await customerVoucherRepo.Query(asNoTracking: false)
                        .FirstOrDefaultAsync(x => x.CustomerVoucherId == order.CustomerVoucherId.Value, ct);

                    if (voucher is not null && voucher.Status == CustomerVoucherStatus.Used)
                    {
                        voucher.Status = CustomerVoucherStatus.Unused;
                        voucher.UsedAtUtc = null;
                        customerVoucherRepo.Update(voucher);
                    }
                }

                orderRepo.Update(order);
                await uow.SaveChangesAsync(ct);
                await uow.CommitAsync(ct);
            }
            catch
            {
                await uow.RollbackAsync(ct);
                throw;
            }
        }

        private static async Task SendVnPayPaymentSuccessEmailAsync(
            Order order,
            IEmailSender emailSender,
            CancellationToken ct)
        {
            var email = order.Customer?.Account?.Email;
            if (string.IsNullOrWhiteSpace(email))
                return;

            var safeName = System.Net.WebUtility.HtmlEncode(order.Customer?.Name ?? "khach hang");
            var body = $@"
                <p>Xin chao {safeName},</p>
                <p>Thanh toan VNPAY cho don hang <strong>#{order.OrderID}</strong> da thanh cong.</p>
                <p>Tong tien: <strong>{order.GrandTotal:N0}d</strong>.</p>
                <p>Paceward se tiep tuc xu ly va cap nhat trang thai giao hang cho ban.</p>";

            await TrySendEmailAsync(emailSender, new EmailMessage(
                To: email,
                Subject: $"Paceward - Thanh toan thanh cong don hang #{order.OrderID}",
                Body: body), ct);
        }

        private static async Task SendVnPayPaymentFailedEmailAsync(
            int orderId,
            string reason,
            IRepository<Order, int> orderRepo,
            IEmailSender emailSender,
            CancellationToken ct)
        {
            var order = await orderRepo.Query(asNoTracking: true)
                .Include(x => x.Customer)
                    .ThenInclude(x => x.Account)
                .FirstOrDefaultAsync(x => x.OrderID == orderId, ct);

            var email = order?.Customer?.Account?.Email;
            if (order is null || string.IsNullOrWhiteSpace(email))
                return;

            var safeName = System.Net.WebUtility.HtmlEncode(order.Customer?.Name ?? "khach hang");
            var safeReason = System.Net.WebUtility.HtmlEncode(reason);
            var body = $@"
                <p>Xin chao {safeName},</p>
                <p>Thanh toan VNPAY cho don hang <strong>#{order.OrderID}</strong> chua thanh cong.</p>
                <p>Ly do: {safeReason}</p>
                <p>Ban co the thuc hien lai thanh toan hoac lien he Paceward de duoc ho tro.</p>";

            await TrySendEmailAsync(emailSender, new EmailMessage(
                To: email,
                Subject: $"Paceward - Thanh toan that bai don hang #{order.OrderID}",
                Body: body), ct);
        }

        private static async Task TrySendEmailAsync(
            IEmailSender emailSender,
            EmailMessage message,
            CancellationToken ct)
        {
            try
            {
                await emailSender.SendAsync(message, ct);
            }
            catch
            {
                // Email failure must not block payment callback.
            }
        }

        private enum VnPayApplyResult
        {
            NotFound = 0,
            Confirmed = 1,
            AlreadyConfirmed = 2
        }
    }
}
