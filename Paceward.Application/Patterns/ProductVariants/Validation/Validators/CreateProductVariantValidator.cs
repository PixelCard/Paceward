using UrbanStep.Application.Patterns.ProductVariants.ChainOfResponsibility.Abstractions;

namespace UrbanStep.Application.Patterns.ProductVariants.Validation
{
    public sealed class CreateProductVariantValidator : ICreateProductVariantValidator
    {
        private readonly ICreateProductVariantValidationChain _chain;

        public CreateProductVariantValidator(ICreateProductVariantValidationChain chain)
        {
            _chain = chain;
        }

        public Task ValidateAsync(CreateProductVariantValidationContext context, CancellationToken ct = default)
        {
            return _chain.ValidateAsync(context, ct);
        }
    }
}
