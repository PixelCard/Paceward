namespace UrbanStep.Application.Patterns.Price.Decorator.Interface
{
    public abstract class PriceDecorator : IPriceCalculator
    {
        protected readonly IPriceCalculator _inner; 
        protected PriceDecorator(IPriceCalculator inner)
        {
            _inner = inner ?? throw new ArgumentNullException(nameof(inner));
        }

        public virtual decimal CalculatePrice()
        {
            return _inner.CalculatePrice();
        }
    }
}
