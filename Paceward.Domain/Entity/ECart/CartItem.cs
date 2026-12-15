using UrbanStep.Domain.Entity.EOptional;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Domain.Entity.ECart
{
    public class CartItem
    {
        public int ID { get; set; }
        public int CartID { get; set; }
        public int? ProductVariantID { get; set; }
        public int? OptionalValueID { get; set; }

        public string Name { get; set; }
        public string OptionSummary { get; set; }
        public string ImageUrl { get; set; }

        public decimal UnitPrice { get; set; }
        public int Quantity { get; set; }
        public DateTime CreatedAt { get; set; }
        public bool IsSelected { get; set; }

        // Navigation
        public Cart Cart { get; set; }
        public ProductVariant ProductVariant { get; set; } = null!;
        public OptionalValue? OptionalValue { get; set; }
    }
}
