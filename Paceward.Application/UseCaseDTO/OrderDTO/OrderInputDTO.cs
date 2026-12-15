using UrbanStep.Application.UseCaseDTO.OrderDetailsDTO;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.UseCaseDTO.OrderDTO
{
    public class OrderInputDTO
    {
        public int OrderID { get; set; }
        public DateTime OrderTime { get; set; }
        public int IDCustomer { get; set; }
        public int? PaymentID { get; set; }
        public PaymentStatus PaymentStatus { get; set; }
        public string? OrderNote { get; set; }
        public OrderStatus OrderStatus { get; set; }

        public decimal Subtotal { get; set; }
        public decimal DiscountTotal { get; set; }
        public decimal ShippingFee { get; set; }
        public decimal GrandTotal { get; set; }

        public bool Status { get; set; }

        public List<OrderDetailsInputDTO> Details { get; set; } = new();
    }
}

