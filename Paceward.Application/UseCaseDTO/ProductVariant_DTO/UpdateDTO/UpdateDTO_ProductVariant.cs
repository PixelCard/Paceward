using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.UseCaseDTO.ProductVariant_DTO.UpdateDTO
{
    public sealed record UpdateDTO_ProductVariant(int Id,
         long ProductId,
         string SKU,
         VariantStatus Status,
         int Quantity,
         string VariantName
        );
}
