using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO.UpdateDTO;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.Patterns.ProductVariants.Validation
{
    public sealed class UpdateProductVariantValidationContext
    {
        public UpdateProductVariantValidationContext(UpdateDTO_ProductVariant input)
        {
            Input = input;
        }

        public UpdateDTO_ProductVariant Input { get; }
        public ProductVariant? Entity { get; set; }
        public string NormalizedSku { get; set; } = string.Empty;
        public string NormalizedVariantName { get; set; } = string.Empty;
    }
}
