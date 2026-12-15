using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Domain.Entity.ECart;

namespace UrbanStep.Application.Usecase.Cart_UC
{
    public class CartTotalsService : ICartTotalsService
    {
        private readonly IRepository<Cart, int> _cartRepo;

        public CartTotalsService(IRepository<Cart, int> cartRepo)
        {
            _cartRepo = cartRepo;
        }

        public async Task RecalculateAsync(int cartId, CancellationToken ct = default)
        {
            var cart = await _cartRepo.Query(asNoTracking: false)
                .Include(c => c.Items)
                .FirstOrDefaultAsync(c => c.ID == cartId, ct);

            if (cart is null) return;

            var selectedItems = cart.Items.Where(i => i.IsSelected);
            var subtotal = selectedItems.Sum(i => i.UnitPrice * i.Quantity);

            cart.Subtotal = subtotal;
            cart.DiscountTotal = 0m;
            cart.ShippingFee = 0m;
            cart.RecalculateTotals();
        }
    }
}
