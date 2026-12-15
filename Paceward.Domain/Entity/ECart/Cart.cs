using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Domain.Entity.ECart
{
    public class Cart
    {
        public int ID { get; set; }
        public int UserID { get; set; }
        public int Status { get; set; }

        public decimal Subtotal { get; set; }
        public decimal DiscountTotal { get; set; }
        public decimal ShippingFee { get; set; }
        public decimal GrandTotal { get; private set; } // computed

        public DateTime? ExpiresAT { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdateAt { get; set; }

        public Account User { get; set; } = null!;

        //1-N
        public ICollection<CartItem> Items { get; set; } = new List<CartItem>();


        public static Cart Create(int userId, decimal subtotal, decimal discountTotal, decimal shippingFee, int status = 0)
        {
            return new Cart
            {
                UserID = userId,
                Status = status,
                Subtotal = subtotal,
                DiscountTotal = discountTotal,
                ShippingFee = shippingFee,
                GrandTotal = (subtotal - discountTotal) + shippingFee,
                CreatedAt = DateTime.UtcNow,
                UpdateAt = DateTime.UtcNow
            };
        }

        // Logic tính lại grand total
        public void RecalculateTotals()
        {
            // Chốt lại số dương
            Subtotal = Math.Max(0m, Subtotal);
            ShippingFee = Math.Max(0m, ShippingFee);

            // Discount không được âm và không vượt Subtotal
            if (DiscountTotal < 0m) DiscountTotal = 0m;
            if (DiscountTotal > Subtotal) DiscountTotal = Subtotal;

            // (tuỳ) Nếu giỏ trống thì reset hết
            if (Items != null && Items.Count == 0)
            {
                Subtotal = 0m;
                DiscountTotal = 0m;
                ShippingFee = 0m;        // nếu muốn miễn phí khi trống
            }

            GrandTotal = Subtotal - DiscountTotal + ShippingFee;

            // Không cho âm tổng cuối
            if (GrandTotal < 0m) GrandTotal = 0m;

            UpdateAt = DateTime.UtcNow;
        }   
    }
}
