namespace UrbanStep.Application.Patterns.ProductVariants.Validation
{
    public interface IUpdateProductVariantValidator
    {
        Task ValidateAsync(UpdateProductVariantValidationContext context, CancellationToken ct = default);
    }
}
