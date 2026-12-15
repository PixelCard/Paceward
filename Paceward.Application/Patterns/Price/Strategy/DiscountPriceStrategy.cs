using UrbanStep.Application.Patterns.Price.Strategy.Interface;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Patterns.Price.Strategy
{
    public class DiscountPriceStrategy : IPriceStrategy
    {
        // Tinh huong B: lay gia sau khi tru DiscountPrice.
        public decimal GetBasePrice(VariantPrice entity)
        {
            if (entity is null) 
                throw new ArgumentNullException(nameof(entity));

            var basePrice = entity.Price - entity.DiscountPrice;
            return basePrice < 0m ? 0m : basePrice;
        }
    }
}
