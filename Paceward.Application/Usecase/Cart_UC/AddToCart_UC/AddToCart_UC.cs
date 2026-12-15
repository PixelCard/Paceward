using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Usecase.Cart_UC;
using UrbanStep.Domain.Entity.ECart;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.Cart_UC.AddToCart_UC
{
    public class AddToCart_UC
    {
        private readonly IRepository<Cart, int> _cartRepo;
        private readonly IRepository<CartItem, int> _cartItemRepo;
        private readonly IRepository<ProductVariant, int> _variantRepo;
        private readonly ICurrentUser _currentUser;
        private readonly ICartTotalsService _cartTotalsService;

        public AddToCart_UC(
            IRepository<Cart, int> cartRepo,
            IRepository<CartItem, int> cartItemRepo,
            IRepository<ProductVariant, int> variantRepo,
            ICurrentUser currentUser,
            ICartTotalsService cartTotalsService)
        {
            _cartRepo = cartRepo;
            _cartItemRepo = cartItemRepo;
            _variantRepo = variantRepo;
            _currentUser = currentUser;
            _cartTotalsService = cartTotalsService;
        }

        public async Task<int> ExecuteAsync(int productVariantId, int quantity, int? optionalValueId = null, CancellationToken ct = default)
        {
            if (quantity <= 0) throw new ArgumentException("Quantity must be > 0");

            var userId = _currentUser.UserId;

            var variant = await _variantRepo.Query(asNoTracking: true)
                .Include(v => v.Product)
                .Include(v => v.VariantPrices)
                .Include(v => v.VariantImages)
                .Include(v => v.VariantOptionValues)
                    .ThenInclude(link => link.OptionalValue)
                .FirstOrDefaultAsync(v => v.Id == productVariantId, ct);

            if (variant is null) throw new KeyNotFoundException("Product variant not found");
            if (variant.Quantity <= 0) throw new InvalidOperationException("Sản phẩm đã hết hàng.");

            int? selectedOptionalValueId = null;
            string selectedOptionLabel = string.Empty;
            if (optionalValueId.HasValue)
            {
                if (optionalValueId.Value <= 0)
                    throw new ArgumentException("OptionalValueId is invalid.");

                selectedOptionalValueId = optionalValueId.Value;

                var matchedOption = variant.VariantOptionValues?
                    .FirstOrDefault(link => link.OptionalValueId == selectedOptionalValueId.Value);

                if (matchedOption is null)
                {
                    throw new InvalidOperationException(
                        $"OptionalValueId={selectedOptionalValueId.Value} không thuộc VariantId={productVariantId}.");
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

            var cart = await _cartRepo.Query(asNoTracking: false)
                .FirstOrDefaultAsync(c => c.UserID == userId && c.Status == 0, ct);

            if (cart is null)
            {
                cart = new Cart { UserID = userId, Status = 0 };
                await _cartRepo.AddAsync(cart, ct);
                await _cartRepo.SaveChangesAsync(ct); // lấy cart.ID
            }

            var item = await _cartItemRepo.Query(asNoTracking: false)
                .FirstOrDefaultAsync(i =>
                    i.CartID == cart.ID &&
                    i.ProductVariantID == productVariantId &&
                    i.OptionalValueID == selectedOptionalValueId,
                    ct);

            if (item is null)
            {
                if (quantity > variant.Quantity)
                {
                    throw new InvalidOperationException($"Số lượng yêu cầu vượt tồn kho. Tồn kho hiện tại: {variant.Quantity}.");
                }

                item = new CartItem
                {
                    CartID = cart.ID,
                    ProductVariantID = productVariantId,
                    OptionalValueID = selectedOptionalValueId,
                    Name = variant.Product?.ProductName ?? variant.VariantName ?? $"Variant #{productVariantId}",
                    OptionSummary = optionSummary,
                    ImageUrl = imageUrl,
                    UnitPrice = unitPrice,
                    Quantity = quantity,
                    CreatedAt = now,
                    IsSelected = true
                };
                await _cartItemRepo.AddAsync(item, ct);
            }
            else
            {
                var newQuantity = item.Quantity + quantity;
                if (newQuantity > variant.Quantity)
                {
                    throw new InvalidOperationException($"Số lượng yêu cầu vượt tồn kho. Tồn kho hiện tại: {variant.Quantity}.");
                }

                item.OptionalValueID = selectedOptionalValueId;
                item.OptionSummary = optionSummary;
                item.ImageUrl = imageUrl;
                item.UnitPrice = unitPrice;
                item.Quantity = newQuantity;
            }

            await _cartTotalsService.RecalculateAsync(cart.ID, ct);
            await _cartItemRepo.SaveChangesAsync(ct);
            return cart.ID;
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
    }
}
