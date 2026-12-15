using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Usecase.Cart_UC;
using UrbanStep.Domain.Entity.ECart;

namespace UrbanStep.Application.Usecase.Cart_UC.SelectorItemCart_UC
{
    public class ToggleCartItemSelectedUC
    {
        private readonly IRepository<Cart, int> _cartRepo;
        private readonly IRepository<CartItem, int> _cartItemRepo;
        private readonly ICurrentUser _currentUser;
        private readonly ICartTotalsService _cartTotalsService;

        public ToggleCartItemSelectedUC(
            IRepository<Cart, int> cartRepo,
            IRepository<CartItem, int> cartItemRepo,
            ICurrentUser currentUser,
            ICartTotalsService cartTotalsService)
        {
            _cartRepo = cartRepo;
            _cartItemRepo = cartItemRepo;
            _currentUser = currentUser;
            _cartTotalsService = cartTotalsService;
        }

        public async Task<bool> ExecuteAsync(int itemId, CancellationToken ct = default)
        {
            var userId = _currentUser.UserId;

            var item = await _cartItemRepo.Query(asNoTracking: false)
                .Join(_cartRepo.Query(),
                    i => i.CartID,
                    c => c.ID,
                    (i, c) => new { i, c })
                .Where(x => x.c.UserID == userId && x.c.Status == 0 && x.i.ID == itemId)
                .Select(x => x.i)
                .FirstOrDefaultAsync(ct);

            if (item is null)
                throw new KeyNotFoundException("Cart item not found");

            item.IsSelected = !item.IsSelected;
            await _cartTotalsService.RecalculateAsync(item.CartID, ct);
            await _cartItemRepo.SaveChangesAsync(ct);

            return item.IsSelected;
        }
    }
}
