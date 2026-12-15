using UrbanStep.Application.Patterns.Price.Decorator.Interface;
using UrbanStep.Application.Patterns.Price.Strategy.Interface;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Patterns.Price.Strategy.Caculate
{
    //đây chính là concrete component , làm tiền đề cho mẫu Decorator
    public class StrategyBasedPriceCalculator : IPriceCalculator
    {
        private readonly IPriceStrategy _price;
        private readonly VariantPrice _entity;
        public StrategyBasedPriceCalculator(IPriceStrategy priceStrategy, VariantPrice variantPrice)
        {
            _price = priceStrategy;
            _entity = variantPrice;
        }
        public decimal CalculatePrice()
        {
            return _price.GetBasePrice(_entity);
        }   
    }
}
