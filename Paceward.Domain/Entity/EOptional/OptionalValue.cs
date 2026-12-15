using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Domain.Entity.EOptional
{
    public class OptionalValue
    {
        public int Id { get; set; }
        public int OptionTypeId { get; set; }
        public string Value { get; set; }
        public int SortOrder { get; set; }
        public decimal  Price { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

     
        public ICollection<VariantOptionValue> VariantOptionValues { get; set; }
        public ICollection<VariantImage> VariantImages { get; set; }
        

        public static OptionalValue create(int OptionTypeId, string Value, int SortOrder, decimal Price)
        {
            return new OptionalValue
            {
                OptionTypeId = OptionTypeId,
                Value = Value,
                SortOrder = SortOrder,
                Price = Price,
                CreatedAt = DateTime.UtcNow
            };
        }
    }
}
