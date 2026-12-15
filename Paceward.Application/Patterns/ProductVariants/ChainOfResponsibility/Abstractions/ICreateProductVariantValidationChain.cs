using UrbanStep.Application.Patterns.ProductVariants.Validation;

namespace UrbanStep.Application.Patterns.ProductVariants.ChainOfResponsibility.Abstractions
{
    public interface ICreateProductVariantValidationChain
    {
        Task ValidateAsync(CreateProductVariantValidationContext context, CancellationToken ct = default);
    }
}
