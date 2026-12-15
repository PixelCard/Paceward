using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Customer_DTO;
using UrbanStep.Application.UseCase.Customer_UC.Loyalty;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.UseCase.Customer_UC
{
    public sealed class BackfillCustomerLoyalty_UC
    {
        private readonly IRepository<Order, int> _orderRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly CustomerLoyaltyPolicy _loyaltyPolicy;

        public BackfillCustomerLoyalty_UC(
            IRepository<Order, int> orderRepo,
            IRepository<Customer, int> customerRepo,
            CustomerLoyaltyPolicy loyaltyPolicy)
        {
            _orderRepo = orderRepo;
            _customerRepo = customerRepo;
            _loyaltyPolicy = loyaltyPolicy;
        }

        public async Task<BackfillCustomerLoyaltyResultDTO> HandleAsync(CancellationToken ct = default)
        {
            var deliveredOrders = await _orderRepo.Query(asNoTracking: true)
                .Where(x => x.Status && x.OrderStatus == OrderStatus.DaGiaoThanhCong)
                .Select(x => new { x.IDCustomer, x.GrandTotal })
                .ToListAsync(ct);

            var pointsByCustomerId = deliveredOrders
                .GroupBy(x => x.IDCustomer)
                .ToDictionary(
                    g => g.Key,
                    g => g.Sum(x => (long)_loyaltyPolicy.CalculateEarnedPoints(x.GrandTotal)));

            var customers = await _customerRepo.Query(asNoTracking: false).ToListAsync(ct);
            var updatedCustomers = 0;

            foreach (var customer in customers)
            {
                pointsByCustomerId.TryGetValue(customer.CustomerID, out var totalPointLong);
                var totalPoint = totalPointLong > int.MaxValue ? int.MaxValue : (int)totalPointLong;
                var resolvedRank = _loyaltyPolicy.ResolveRank(totalPoint);

                if (customer.MemberPoint == totalPoint && customer.Rank == resolvedRank)
                    continue;

                customer.MemberPoint = totalPoint;
                customer.Rank = resolvedRank;
                _customerRepo.Update(customer);
                updatedCustomers++;
            }

            await _customerRepo.SaveChangesAsync(ct);

            return new BackfillCustomerLoyaltyResultDTO(
                updatedCustomers,
                deliveredOrders.Count
            );
        }
    }
}
