using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.UseCaseDTO.VariantPrice_DTO
{
    public static class VariantPriceMapping
    {
        public static VariantPrice ToEnity(this VariantPriceInputDTO input)
        {
            return VariantPrice.Create(
                 input.VariantId,
                 input.OptionalValueId,
                 input.Currency,
                 input.Price,
                 input.DiscountPrice,
                 input.Status,
                 input?.ValidFrom,
                 input?.ValidTo
            );
        }
        public static VariantPriceOutputDTO ToResult(this VariantPrice input)
        {
            return new VariantPriceOutputDTO(
                 input.Id,
                 input.VariantId,
                 input.OptionalValueId,
                 input.Currency,
                 input.Price,
                 input.DiscountPrice,
                 input.Status,
                 input?.ValidFrom,
                 input?.ValidTo
             );
        }
    }
}
