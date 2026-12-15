using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.UseCaseDTO.ProductVariant_DTO
{
    public sealed record ProductVariantOutput(
     string SKU,
     VariantStatus Status,
     long ProductId,
     int Quantity,
     int Id,
     string VariantName);
}
