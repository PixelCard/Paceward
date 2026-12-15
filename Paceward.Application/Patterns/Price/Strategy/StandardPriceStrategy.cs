using UrbanStep.Application.Patterns.Price.Strategy.Interface;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Patterns.Price.Strategy
{
    public class StandardPriceStrategy : IPriceStrategy
    {
        // Tinh huong A: lay gia niem yet, khong ap dung khuyen mai.
        public decimal GetBasePrice(VariantPrice entity)
        {
            if (entity is null)
                throw new ArgumentNullException(nameof(entity));

            return entity.Price < 0m ? 0m : entity.Price;
        }
    }
}
