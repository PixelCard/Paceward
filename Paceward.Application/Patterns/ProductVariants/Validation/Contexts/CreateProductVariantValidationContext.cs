using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO;

namespace UrbanStep.Application.Patterns.ProductVariants.Validation
{
    public sealed class CreateProductVariantValidationContext
    {
        public CreateProductVariantValidationContext(ProductVariantInput input)
        {
            Input = input;
        }

        public ProductVariantInput Input { get; }
        public string NormalizedSku { get; set; } = string.Empty;
        public string NormalizedVariantName { get; set; } = string.Empty;
    }
}
