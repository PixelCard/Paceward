using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.UseCaseDTO.StatisticsDTO
{
    public sealed class RevenueStatisticsPointDTO
    {
        public DateTime Date { get; set; }
        public decimal Revenue { get; set; }
        public int OrderCount { get; set; }
        public List<RevenueStatisticsOrderItemDTO> Orders { get; set; } = new();
    }

    public sealed class RevenueStatisticsOrderItemDTO
    {
        public int OrderId { get; set; }
        public int CustomerId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public DateTime OrderTime { get; set; }
        public decimal GrandTotal { get; set; }
        public OrderStatus OrderStatus { get; set; }
        public PaymentStatus PaymentStatus { get; set; }
    }
}

