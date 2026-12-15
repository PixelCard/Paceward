using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.CartDTO.GetCart_DTO;
using UrbanStep.Domain.Entity.ECart;

namespace UrbanStep.Application.Usecase.Cart_UC.GetCart_UC
{
    public class GetCart_UC
    {
        private readonly IRepository<Cart, int> _cartRepo;
        private readonly ICurrentUser _currentUser;

        public GetCart_UC(
            IRepository<Cart, int> cartRepo,
            ICurrentUser currentUser)
        {
            _cartRepo = cartRepo;
            _currentUser = currentUser;
        }

        public async Task<CartResponseDto> HandleAsync(CancellationToken ct = default)
        {
            var userId = _currentUser.UserId;

            var cart = await _cartRepo.Query(asNoTracking: true)
                .Include(c => c.Items)
                .ThenInclude(i => i.ProductVariant)
                .FirstOrDefaultAsync(c => c.UserID == userId && c.Status == 0, ct);

            // Nếu user chưa có giỏ hàng, trả về một giỏ hàng rỗng
            if (cart is null)
            {
                return new CartResponseDto();
            }

            // Map Entity sang DTO để trả về cho Frontend
            return new CartResponseDto
            {
                CartId = cart.ID,
                Subtotal = cart.Subtotal,
                DiscountTotal = cart.DiscountTotal,
                ShippingFee = cart.ShippingFee,
                GrandTotal = cart.GrandTotal,
                Items = cart.Items.Select(i => new CartItemResponseDto
                {
                    Id = i.ID,
                    ProductVariantId = i.ProductVariantID,
                    OptionalValueId = i.OptionalValueID,
                    Name = i.Name,
                    OptionSummary = i.OptionSummary,
                    ImageUrl = i.ImageUrl,
                    UnitPrice = i.UnitPrice,
                    Quantity = i.Quantity,
                    AvailableStock = i.ProductVariant != null ? Math.Max(0, i.ProductVariant.Quantity) : 0,
                    IsSelected = i.IsSelected
                }).ToList()
            };
        }
    }
}
