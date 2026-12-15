using UrbanStep.Application.Patterns.ProductVariants.Validation;

namespace UrbanStep.Application.Patterns.ProductVariants.ChainOfResponsibility.Abstractions
{
    public interface IUpdateProductVariantValidationChain
    {
        Task ValidateAsync(UpdateProductVariantValidationContext context, CancellationToken ct = default);
    }
}
