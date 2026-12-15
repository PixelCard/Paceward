using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Domain.Entity.E_Order
{
    public class OrderDetail
    {

        //Primary key 
        public int OrderID { get; set; }
        public long? ProductID { get; set; }
        public int ProductVariantID { get; set; } // biến thể ( có thể xem là thể loại ) 
        // 0 means no specific optional value selected.
        public int OptionalValueID { get; set; }
        public int Quantity { get; set; }

        //giá gốc
        public decimal UnitPrice { get; set; }
        public decimal Discount { get; set; }

        //giá bán
        public decimal TotalPrice { get; private set; }


        // có thể xem như là mã ISO
        public string SKU { get; set; }
        public string Name { get; set; }
        public string OptionSummary { get; set; }
        public string ImageUrl { get; set; }

        // Navigation
        public Order Order { get; set; }
        public Product Product { get; set; }
        public ProductVariant ProductVariant { get; set; }
        public static OrderDetail Create(
              int orderId,
              long? productId,
              int productVariantId,
              int optionalValueId,
              int quantity,
              decimal unitPrice,
              decimal discount,
              string sku,
              string name,
              string optionSummary,
              string imageUrl)
        {
            if (quantity <= 0) throw new ArgumentOutOfRangeException(nameof(quantity), "Số lượng phải lớn hơn 0.");
            if (unitPrice < 0) throw new ArgumentOutOfRangeException(nameof(unitPrice), "Đơn giá phải lớn hơn hoặc bằng 0.");
            if (discount < 0) throw new ArgumentOutOfRangeException(nameof(discount), "Giảm giá phải lớn hơn hoặc bằng 0.");

            return new OrderDetail
            {
                OrderID = orderId,
                ProductID = productId,
                ProductVariantID = productVariantId,
                OptionalValueID = optionalValueId,
                Quantity = quantity,
                UnitPrice = unitPrice,
                Discount = discount,
                SKU = sku,
                Name = name,
                OptionSummary = optionSummary,
                ImageUrl = imageUrl
            };
        }

        public void IncreaseQuantity(int quantity)
        {
            if (quantity <= 0) throw new ArgumentOutOfRangeException(nameof(quantity), "Số lượng phải lớn hơn 0.");
            Quantity += quantity;
        }

        public void SetQuantity(int quantity)
        {
            if (quantity <= 0) throw new ArgumentOutOfRangeException(nameof(quantity), "Số lượng phải lớn hơn 0.");
            Quantity = quantity;
        }
    }
}
