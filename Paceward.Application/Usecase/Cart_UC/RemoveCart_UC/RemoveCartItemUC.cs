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

namespace UrbanStep.Application.Usecase.Cart_UC.RemoveCart_UC
{
    public class RemoveCartItemUC
    {
        private readonly IRepository<Cart, int> _cartRepo;
        private readonly IRepository<CartItem, int> _cartItemRepo;
        private readonly ICurrentUser _currentUser;
        private readonly ICartTotalsService _cartTotalsService;

        public RemoveCartItemUC(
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

        public async Task ExecuteAsync(int itemId, CancellationToken ct = default)
        {
            var userId = _currentUser.UserId;

            // đảm bảo item thuộc cart active của user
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

            var cartId = item.CartID;
            _cartItemRepo.Remove(item);
            await _cartTotalsService.RecalculateAsync(cartId, ct);
            await _cartItemRepo.SaveChangesAsync(ct);
        }
    }
}
