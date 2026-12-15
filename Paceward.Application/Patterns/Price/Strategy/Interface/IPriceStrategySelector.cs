using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Patterns.Price.Strategy.Interface
{
    //tại sao lại cần selector?
    // Vì có thể có nhiều chiến lược tính giá khác nhau
    // và chúng ta cần một cách để chọn chiến lược phù hợp dựa trên dữ liệu
    // của VariantPrice và thời điểm hiện tại.

    public interface IPriceStrategySelector
    {
        IPriceStrategy Select(VariantPrice entity, DateTime utcNow);
    }
}
