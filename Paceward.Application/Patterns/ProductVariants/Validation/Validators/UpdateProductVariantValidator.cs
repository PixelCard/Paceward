using UrbanStep.Application.Patterns.ProductVariants.ChainOfResponsibility.Abstractions;

namespace UrbanStep.Application.Patterns.ProductVariants.Validation
{
    public sealed class UpdateProductVariantValidator : IUpdateProductVariantValidator
    {
        private readonly IUpdateProductVariantValidationChain _chain;

        public UpdateProductVariantValidator(IUpdateProductVariantValidationChain chain)
        {
            _chain = chain;
        }
        public Task ValidateAsync(UpdateProductVariantValidationContext context, CancellationToken ct = default)
        {
            return _chain.ValidateAsync(context, ct);
        }
    }
}
