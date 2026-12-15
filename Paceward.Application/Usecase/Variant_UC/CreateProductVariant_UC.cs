using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Patterns.ProductVariants.Validation;
using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.Usecase.ProductVariant_UC
{
    public sealed class CreateProductVariant_UC
    {
        private readonly IRepository<ProductVariant, int> _variantRepo;
        private readonly IUnitOfWorkApplication _uow;
        private readonly ICreateProductVariantValidator _validator;

        public CreateProductVariant_UC(
            IRepository<ProductVariant, int> variantRepo,
            ICreateProductVariantValidator validator,
            IUnitOfWorkApplication uow)
        {
            _variantRepo = variantRepo;
            _validator = validator;
            _uow = uow;
        }

        public async Task<ProductVariantOutput> HandleAsync(ProductVariantInput input, CancellationToken ct = default)
        {
            var context = new CreateProductVariantValidationContext(input);
            await _validator.ValidateAsync(context, ct);

            var entity = new ProductVariantInput(
                context.Input.ProductId,
                context.NormalizedSku,
                context.Input.Status,
                context.Input.Quantity,
                context.NormalizedVariantName
            ).ToEnity();

            await _variantRepo.AddAsync(entity, ct);
            await _uow.SaveChangesAsync(ct);

            return entity.ToResult();
        }
    }
}
