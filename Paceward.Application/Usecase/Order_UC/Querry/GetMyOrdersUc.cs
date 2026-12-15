using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.Pages;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.OrderDTO.GetAllOrder;
using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.Usecase.Order_UC
{
    public sealed class GetMyOrdersUc
    {
        private readonly GetOrdersUc _getOrdersUc;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly ICurrentUser _currentUser;

        public GetMyOrdersUc(
            GetOrdersUc getOrdersUc,
            IRepository<Customer, int> customerRepo,
            ICurrentUser currentUser)
        {
            _getOrdersUc = getOrdersUc;
            _customerRepo = customerRepo;
            _currentUser = currentUser;
        }

        public async Task<PagedResult<OrderListItemDTO>> ExecuteAsync(GetOrdersQueryDTO query, CancellationToken ct = default)
        {
            var userId = _currentUser.UserId;

            var customer = await _customerRepo.Query(asNoTracking: true)
                .FirstOrDefaultAsync(c => c.IDAccount == userId, ct);

            if (customer is null)
                throw new KeyNotFoundException("Khong tim thay thong tin khach hang.");

            query.CustomerId = customer.CustomerID;
            return await _getOrdersUc.ExecuteAsync(query, ct);
        }
    }
}

