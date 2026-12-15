namespace UrbanStep.Application.Patterns.ProductVariants.Validation
{
    public interface ICreateProductVariantValidator
    {
        Task ValidateAsync(CreateProductVariantValidationContext context, CancellationToken ct = default);
    }
}
