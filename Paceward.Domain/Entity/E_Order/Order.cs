using System.ComponentModel.DataAnnotations.Schema;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EPayment;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Domain.Entity.E_Order
{
    public enum OrderStatus
    {
        ChoXacNhan = 1,
        DangDongGoi = 2,
        DangGiao = 3,
        DaGiaoThanhCong = 4,
        DaHuy = 5,
        GiaoThatBai = 6
    }

    public enum PaymentStatus
    {
        ChuaThanhToan = 1,
        DaThanhToan = 2
    }

    public class Order
    {
        public int OrderID { get; set; }
        public DateTime OrderTime { get; set; }

        public int IDCustomer { get; set; }
        public Customer Customer { get; set; } = default!;

        public int? PaymentID { get; set; }
        public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.ChuaThanhToan;

        public string? OrderNote { get; set; }
        public OrderStatus OrderStatus { get; set; }

        public decimal Subtotal { get; set; }
        public decimal DiscountTotal { get; set; }
        public decimal ShippingFee { get; set; }
        public decimal GrandTotal { get; private set; }

        public bool Status { get; set; } = true;
        public int? CustomerVoucherId { get; set; }

        public ICollection<OrderDetail> Details { get; set; } = new List<OrderDetail>();

        [ForeignKey(nameof(PaymentID))]
        public PaymentMethod? Payment { get; set; }
        public CustomerVoucher? CustomerVoucher { get; set; }

        public static Order Create(
            DateTime orderTime,
            int customerID,
            int? paymentID,
            OrderStatus orderStatus,
            string? orderNote,
            decimal subtotal,
            decimal discountTotal,
            decimal shippingFee)
        {
            var grandTotal = subtotal - discountTotal + shippingFee;
            return new Order
            {
                OrderTime = orderTime,
                IDCustomer = customerID,
                PaymentID = paymentID,
                PaymentStatus = PaymentStatus.ChuaThanhToan,
                OrderStatus = orderStatus,
                OrderNote = orderNote,
                Subtotal = subtotal,
                DiscountTotal = discountTotal,
                ShippingFee = shippingFee,
                GrandTotal = grandTotal
            };
        }

        public void AddItem(OrderDetail item)
        {
            ArgumentNullException.ThrowIfNull(item);

            if (item.Quantity <= 0)
                throw new ArgumentOutOfRangeException(nameof(item.Quantity), "Số lượng phải lớn hơn 0.");

            if (Details.Any(d =>
                d.ProductVariantID == item.ProductVariantID &&
                d.OptionalValueID == item.OptionalValueID))
            {
                throw new InvalidOperationException(
                    $"Biến thể '{item.ProductVariantID}' với optional value '{item.OptionalValueID}' đã tồn tại trong đơn hàng.");
            }

            item.OrderID = OrderID;
            Details.Add(item);
            RecalculateTotalsFromDetails();
        }

        public void RemoveItem(int productVariantId, int optionalValueId = 0)
        {
            var item = Details.FirstOrDefault(d =>
                d.ProductVariantID == productVariantId &&
                d.OptionalValueID == optionalValueId)
                ?? throw new KeyNotFoundException(
                    $"Không tìm thấy biến thể '{productVariantId}' với optional value '{optionalValueId}' trong đơn hàng.");

            Details.Remove(item);
            RecalculateTotalsFromDetails();
        }

        public void RecalculateTotalsFromDetails()
        {
            Subtotal = Details.Sum(d => Math.Max(0m, d.UnitPrice) * d.Quantity);
            DiscountTotal = Details.Sum(d => Math.Max(0m, d.Discount) * d.Quantity);
            ShippingFee = Math.Max(0m, ShippingFee);
        }
    }
}
