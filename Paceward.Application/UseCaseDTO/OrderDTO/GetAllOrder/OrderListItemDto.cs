using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.UseCaseDTO.OrderDTO.GetAllOrder
{
    public sealed class OrderListItemDTO
    {
        public int OrderID { get; set; }
        public DateTime OrderTime { get; set; }
        public int IDCustomer { get; set; }
        public int? PaymentID { get; set; }
        public PaymentStatus PaymentStatus { get; set; }
        public OrderStatus OrderStatus { get; set; }

        public decimal Subtotal { get; set; }
        public decimal DiscountTotal { get; set; }
        public decimal ShippingFee { get; set; }
        public decimal GrandTotal { get; set; }

        public bool Status { get; set; }
    }
}
