using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.OrderDTO;
using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.Usecase.Order_UC
{
    public sealed class GetMyOrderDetailsUc
    {
        private readonly GetOrderDetailsUc _getOrderDetailsUc;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly ICurrentUser _currentUser;

        public GetMyOrderDetailsUc(
            GetOrderDetailsUc getOrderDetailsUc,
            IRepository<Customer, int> customerRepo,
            ICurrentUser currentUser)
        {
            _getOrderDetailsUc = getOrderDetailsUc;
            _customerRepo = customerRepo;
            _currentUser = currentUser;
        }

        public async Task<OrderInputDTO> ExecuteAsync(int orderId, CancellationToken ct = default)
        {
            var userId = _currentUser.UserId;

            var customer = await _customerRepo.Query(asNoTracking: true)
                .FirstOrDefaultAsync(c => c.IDAccount == userId, ct);

            if (customer is null)
                throw new KeyNotFoundException("Khong tim thay thong tin khach hang.");

            var order = await _getOrderDetailsUc.ExecuteAsync(orderId, ct);
            if (order.IDCustomer != customer.CustomerID)
                throw new KeyNotFoundException("Order not found.");

            return order;
        }
    }
}

