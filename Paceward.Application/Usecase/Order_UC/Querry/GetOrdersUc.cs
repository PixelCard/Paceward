using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Common.Pages;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.OrderDTO.GetAllOrder;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Usecase.Order_UC
{
    public sealed class GetOrdersUc
    {
        private readonly IRepository<Order, int> _orderRepo;
        private readonly IAppLogger<GetOrdersUc> _logger;

        public GetOrdersUc(
            IRepository<Order, int> orderRepo,
            IAppLogger<GetOrdersUc> logger)
        {
            _orderRepo = orderRepo;
            _logger = logger;
        }

        public async Task<PagedResult<OrderListItemDTO>> ExecuteAsync(GetOrdersQueryDTO q, CancellationToken ct = default)
        {
            var page = q.Page <= 0 ? 1 : q.Page;
            var pageSize = q.PageSize <= 0 ? 20 : Math.Min(q.PageSize, 200);

            using var scope = _logger.BeginScope(new Dictionary<string, object?>
            {
                ["module"] = "Order",
                ["useCase"] = nameof(GetOrdersUc),
                ["page"] = page,
                ["pageSize"] = pageSize
            });

            _logger.LogInformation("Get orders started. Page={Page}, PageSize={PageSize}", page, pageSize);

            var query = _orderRepo.Query(asNoTracking: true);
            var fromDate = q.From?.Date;
            var toDateExclusive = q.To?.Date.AddDays(1);

            if (q.Status.HasValue)
                query = query.Where(x => x.Status == q.Status.Value);

            if (q.OrderStatus.HasValue)
                query = query.Where(x => x.OrderStatus == q.OrderStatus.Value);

            if (q.CustomerId.HasValue)
                query = query.Where(x => x.IDCustomer == q.CustomerId.Value);

            if (fromDate.HasValue)
                query = query.Where(x => x.OrderTime >= fromDate.Value);

            if (toDateExclusive.HasValue)
                query = query.Where(x => x.OrderTime < toDateExclusive.Value);

            var total = await query.CountAsync(ct);

            var items = await query
                .OrderByDescending(x => x.OrderTime)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new OrderListItemDTO
                {
                    OrderID = x.OrderID,
                    OrderTime = x.OrderTime,
                    IDCustomer = x.IDCustomer,
                    PaymentID = x.PaymentID,
                    PaymentStatus = x.PaymentStatus,
                    OrderStatus = x.OrderStatus,
                    Subtotal = x.Subtotal,
                    DiscountTotal = x.DiscountTotal,
                    ShippingFee = x.ShippingFee,
                    GrandTotal = x.GrandTotal,
                    Status = x.Status
                })
                .ToListAsync(ct);

            _logger.LogInformation(
                "Get orders succeeded. Page={Page}, PageSize={PageSize}, Total={Total}, Returned={Returned}",
                page,
                pageSize,
                total,
                items.Count);

            return new PagedResult<OrderListItemDTO>
            {
                Page = page,
                PageSize = pageSize,
                Total = total,
                Items = items
            };
        }
    }
}

