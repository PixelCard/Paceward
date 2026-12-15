using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Patterns.Price.Strategy.Interface
{
    public interface IPriceStrategy
    {
        decimal GetBasePrice(VariantPrice entity);

    }
}
