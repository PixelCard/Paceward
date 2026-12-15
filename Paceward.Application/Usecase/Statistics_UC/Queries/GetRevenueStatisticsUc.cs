using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.StatisticsDTO;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Usecase.Statistics_UC
{
    public sealed class GetRevenueStatisticsUc
    {
        private readonly IRepository<Order, int> _orderRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly IAppLogger<GetRevenueStatisticsUc> _logger;

        public GetRevenueStatisticsUc(
            IRepository<Order, int> orderRepo,
            IRepository<Customer, int> customerRepo,
            IAppLogger<GetRevenueStatisticsUc> logger)
        {
            _orderRepo = orderRepo;
            _customerRepo = customerRepo;
            _logger = logger;
        }

        public Task<RevenueStatisticsResponseDTO> ExecuteAsync(
            RevenueStatisticsQueryDTO query,
            CancellationToken ct = default)
        {
            ct.ThrowIfCancellationRequested();

            var (from, to) = NormalizeRange(query.From, query.To);
            var toExclusive = to.AddDays(1);

            using var scope = _logger.BeginScope(new Dictionary<string, object?>
            {
                ["module"] = "Statistics",
                ["useCase"] = nameof(GetRevenueStatisticsUc),
                ["from"] = from,
                ["to"] = to
            });

            _logger.LogInformation("Revenue statistics started. From={From}, To={To}", from, to);

            var deliveredOrders = _orderRepo.Query(asNoTracking: true)
                .Where(o =>
                    o.Status &&
                    o.OrderStatus == OrderStatus.DaGiaoThanhCong &&
                    o.OrderTime >= from &&
                    o.OrderTime < toExclusive)
                .OrderBy(o => o.OrderTime)
                .ToList();

            var customerMap = _customerRepo.Query(asNoTracking: true)
                .Where(x => deliveredOrders.Select(o => o.IDCustomer).Contains(x.CustomerID))
                .ToDictionary(x => x.CustomerID, x => x.Name);

            var grouped = deliveredOrders
                .GroupBy(o => o.OrderTime.Date)
                .Select(g => new RevenueStatisticsPointDTO
                {
                    Date = g.Key,
                    Revenue = g.Sum(x => x.GrandTotal),
                    OrderCount = g.Count(),
                    Orders = g.Select(x => new RevenueStatisticsOrderItemDTO
                    {
                        OrderId = x.OrderID,
                        CustomerId = x.IDCustomer,
                        CustomerName = customerMap.TryGetValue(x.IDCustomer, out var customerName)
                            ? customerName
                            : $"KH #{x.IDCustomer}",
                        OrderTime = x.OrderTime,
                        GrandTotal = x.GrandTotal,
                        OrderStatus = x.OrderStatus,
                        PaymentStatus = x.PaymentStatus
                    }).ToList()
                })
                .OrderBy(x => x.Date)
                .ToList();

            var groupedByDate = grouped.ToDictionary(x => x.Date, x => x);
            var series = new List<RevenueStatisticsPointDTO>();
            for (var day = from; day <= to; day = day.AddDays(1))
            {
                if (groupedByDate.TryGetValue(day, out var existing))
                {
                    series.Add(existing);
                    continue;
                }

                series.Add(new RevenueStatisticsPointDTO
                {
                    Date = day,
                    Revenue = 0,
                    OrderCount = 0,
                    Orders = new List<RevenueStatisticsOrderItemDTO>()
                });
            }

            var totalRevenue = series.Sum(x => x.Revenue);
            var totalOrders = series.Sum(x => x.OrderCount);
            var averageOrderValue = totalOrders == 0 ? 0 : totalRevenue / totalOrders;

            var response = new RevenueStatisticsResponseDTO
            {
                Summary = new RevenueStatisticsSummaryDTO
                {
                    TotalRevenue = totalRevenue,
                    TotalOrders = totalOrders,
                    AverageOrderValue = averageOrderValue
                },
                Series = series,
                Range = new RevenueStatisticsRangeDTO
                {
                    From = from,
                    To = to
                }
            };

            _logger.LogInformation(
                "Revenue statistics finished. From={From}, To={To}, TotalOrders={TotalOrders}, TotalRevenue={TotalRevenue}",
                from,
                to,
                totalOrders,
                totalRevenue);

            return Task.FromResult(response);
        }

        private static (DateTime From, DateTime To) NormalizeRange(DateTime? from, DateTime? to)
        {
            var today = DateTime.Today;
            var defaultFrom = today.AddDays(-6);
            var safeFrom = (from ?? defaultFrom).Date;
            var safeTo = (to ?? today).Date;

            if (safeFrom > safeTo)
            {
                (safeFrom, safeTo) = (safeTo, safeFrom);
            }

            return (safeFrom, safeTo);
        }
    }
}

