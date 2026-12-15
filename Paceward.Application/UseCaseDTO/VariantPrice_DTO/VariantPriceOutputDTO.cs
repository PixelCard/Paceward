using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.UseCaseDTO.VariantPrice_DTO
{
    public sealed record VariantPriceOutputDTO(
         int Id,
         int VariantId,
         int? OptionalValueId,
         string Currency,
         decimal Price,
         decimal DiscountPrice,
         PriceStatus Status,
         DateTime? ValidFrom,
         DateTime? ValidTo);
}
