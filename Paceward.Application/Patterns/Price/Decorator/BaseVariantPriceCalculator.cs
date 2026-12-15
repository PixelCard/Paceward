using UrbanStep.Application.Patterns.Price.Decorator.Interface;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Patterns.Price.Decorator
{
    public class BaseVariantPriceCalculator : IPriceCalculator
    {
        private readonly VariantPrice _entity;

        public BaseVariantPriceCalculator(VariantPrice entity)
        {
            if (entity is null) throw new ArgumentNullException(nameof(entity));
            _entity = entity;
        }
        public decimal CalculatePrice()
        {
            // Base component mặc định: giá niêm yết.
            return _entity.Price < 0m ? 0m : _entity.Price;
        }
    }
}
