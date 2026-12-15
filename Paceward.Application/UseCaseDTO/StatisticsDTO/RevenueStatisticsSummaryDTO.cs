namespace UrbanStep.Application.UseCaseDTO.StatisticsDTO
{
    public sealed class RevenueStatisticsSummaryDTO
    {
        public decimal TotalRevenue { get; set; }
        public int TotalOrders { get; set; }
        public decimal AverageOrderValue { get; set; }
    }
}

