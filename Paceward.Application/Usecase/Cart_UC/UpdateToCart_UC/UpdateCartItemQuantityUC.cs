using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Usecase.Cart_UC;
using UrbanStep.Application.UseCaseDTO.CartDTO.UpdateQTY_DTO;
using UrbanStep.Domain.Entity.ECart;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.Usecase.Cart_UC.UpdateToCart_UC
{
    public class UpdateCartItemQuantityUC
    {
        private readonly IRepository<Cart, int> _cartRepo;
        private readonly IRepository<CartItem, int> _cartItemRepo;
        private readonly IRepository<ProductVariant, int> _variantRepo;
        private readonly ICurrentUser _currentUser;
        private readonly ICartTotalsService _cartTotalsService;

        public UpdateCartItemQuantityUC(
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

        public async Task ExecuteAsync(int itemId, UpdateQtyDto updateQtyDto, CancellationToken ct = default)
        {
            if (updateQtyDto.quantity <= 0) throw new ArgumentException("Quantity must be > 0");

            var userId = _currentUser.UserId;

            var item = await _cartItemRepo.Query(asNoTracking: false)
                .Join(_cartRepo.Query(),
                    i => i.CartID,
                    c => c.ID,
                    (i, c) => new { i, c })
                .Where(x => x.c.UserID == userId && x.c.Status == 0 && x.i.ID == itemId)
                .Select(x => x.i)
                .FirstOrDefaultAsync(ct);

            if (item is null) throw new KeyNotFoundException("Cart item not found");
            if (!item.ProductVariantID.HasValue || item.ProductVariantID.Value <= 0)
                throw new InvalidOperationException("Cart item không có ProductVariant hợp lệ.");

            var variant = await _variantRepo.GetByIdAsync(item.ProductVariantID.Value, ct);
            if (variant is null) throw new KeyNotFoundException("Product variant not found.");
            if (updateQtyDto.quantity > variant.Quantity)
                throw new InvalidOperationException($"Số lượng yêu cầu vượt tồn kho. Tồn kho hiện tại: {variant.Quantity}.");

            item.Quantity = updateQtyDto.quantity;
            await _cartTotalsService.RecalculateAsync(item.CartID, ct);

            await _cartItemRepo.SaveChangesAsync(ct);
        }
    }
}
