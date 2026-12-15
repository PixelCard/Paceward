using UrbanStep.Application.Patterns.Price.Strategy.Interface;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Patterns.Price.Strategy
{
    //nơi diễn ra logic chọn giá ở thời điểm runtime
    public sealed class DefaultPriceStrategySelector : IPriceStrategySelector
    {
        private static readonly IPriceStrategy StandardStrategy = new StandardPriceStrategy();
        private static readonly IPriceStrategy DiscountStrategy = new DiscountPriceStrategy();

        public IPriceStrategy Select(VariantPrice entity, DateTime utcNow)
        {
            if (entity is null) throw new ArgumentNullException(nameof(entity));

            //nếu thỏa điều kiện thì trả về giá giảm - không thỏa thì giá niêm yết
            return ShouldUseDiscountPrice(entity, utcNow)
                ? DiscountStrategy
                : StandardStrategy;
        }

        private static bool ShouldUseDiscountPrice(VariantPrice entity, DateTime utcNow)
        {
            //kiểm tra trạng thái của giá
            if (entity.Status != PriceStatus.Active) 
                return false;

            //kiểm tra giá giảm phải lớn hơn 0
            if (entity.DiscountPrice <= 0m) 
                return false;

            //kiểm tra thời gian hiệu lực giảm giá
            var validFrom = entity.ValidFrom ?? DateTime.MinValue;
            var validTo = entity.ValidTo ?? DateTime.MaxValue;

            return utcNow >= validFrom && utcNow <= validTo;
        }
    }
}
