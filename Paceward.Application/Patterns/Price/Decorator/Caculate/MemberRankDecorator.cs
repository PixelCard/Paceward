using UrbanStep.Application.Patterns.Price.Decorator.Interface;

namespace UrbanStep.Application.Patterns.Price.Decorator.Caculate
{
    public class MemberRankDecorator : PriceDecorator
    {
        private readonly decimal _discountRate; // Ti le giam (VD: 0.03 cho 3%)

        public MemberRankDecorator(IPriceCalculator inner, decimal discountRate) : base(inner)
        {
            if (discountRate < 0m || discountRate > 1m)
                throw new ArgumentOutOfRangeException(nameof(discountRate), "discountRate phai nam trong khoang [0..1].");

            _discountRate = discountRate;
        }

        public override decimal CalculatePrice()
        {
            var price = base.CalculatePrice();
            var finalPrice = price - price * _discountRate;
            return finalPrice < 0m ? 0m : finalPrice;
        }
    }
}
