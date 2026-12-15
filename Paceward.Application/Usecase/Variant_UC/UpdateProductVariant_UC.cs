using UrbanStep.Application.Patterns.Observer.Abstractions;
using UrbanStep.Application.Patterns.Observer.Events;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Patterns.ProductVariants.Validation;
using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO;
using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO.UpdateDTO;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.Usecase.ProductVariant_UC
{
    public sealed class UpdateProductVariant_UC
    {
        private readonly IRepository<ProductVariant, int> _variantRepo;
        private readonly IUnitOfWorkApplication _uow;
        private readonly IUpdateProductVariantValidator _validator;
        private readonly IAppEventDispatcher _eventDispatcher;

        public UpdateProductVariant_UC(
            IRepository<ProductVariant, int> variantRepo,
            IUpdateProductVariantValidator validator,
            IUnitOfWorkApplication uow,
            IAppEventDispatcher eventDispatcher)
        {
            _variantRepo = variantRepo;
            _validator = validator;
            _uow = uow;
            _eventDispatcher = eventDispatcher;
        }

        public async Task<ProductVariantOutput> HandleAsync(UpdateDTO_ProductVariant input, CancellationToken ct = default)
        {
            var context = new UpdateProductVariantValidationContext(input);
            await _validator.ValidateAsync(context, ct);

            var entity = context.Entity!;
            var oldQty = entity.Quantity;

            entity.ProductId = context.Input.ProductId;
            entity.SKU = context.NormalizedSku;
            entity.Status = context.Input.Status;
            entity.Quantity = context.Input.Quantity;
            entity.VariantName = context.NormalizedVariantName;

            _variantRepo.Update(entity);

            if (entity.Quantity > oldQty)
            {
                await _eventDispatcher.PublishAsync(
                    new ProductRestockedEvent(
                        entity.ProductId,
                        entity.Id,
                        oldQty,
                        entity.Quantity,
                        DateTime.UtcNow),
                    ct);
            }

            await _uow.SaveChangesAsync(ct);

            return entity.ToResult();
        }
    }
}

