using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.VariantOptionValue_DTO;
using UrbanStep.Domain.Entity.EOptional;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantOptionValue_UC
{
    public sealed class CreateVariantOptionValue_UC
    {
        private readonly IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> _repo;
        private readonly IRepository<ProductVariant, int> _variantRepo;
        private readonly IRepository<OptionalValue, int> _optionalValueRepo;

        public CreateVariantOptionValue_UC(
            IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> repo,
            IRepository<ProductVariant, int> variantRepo,
            IRepository<OptionalValue, int> optionalValueRepo)
        {
            _repo = repo;
            _variantRepo = variantRepo;
            _optionalValueRepo = optionalValueRepo;
        }

        public async Task<VariantOptionValueOutput_DTO> HandleAsync(VariantOptionValueInput_DTO input, CancellationToken ct = default)
        {
            if (input.VariantId <= 0)
                throw new ArgumentException("VariantId không hợp lệ.");

            if (input.OptionalValueId <= 0)
                throw new ArgumentException("OptionalValueId không hợp lệ.");

            var variant = await _variantRepo.GetByIdAsync(input.VariantId, ct);
            if (variant is null)
                throw new KeyNotFoundException($"Không tìm thấy VariantId={input.VariantId}.");

            var optionalValue = await _optionalValueRepo.GetByIdAsync(input.OptionalValueId, ct);
            if (optionalValue is null)
                throw new KeyNotFoundException($"Không tìm thấy OptionalValueId={input.OptionalValueId}.");

            var existed = await _repo.AnyAsync(
                x => x.VariantId == input.VariantId && x.OptionalValueId == input.OptionalValueId,
                ct);
            if (existed)
                throw new InvalidOperationException("Liên kết Variant-OptionValue đã tồn tại.");

            var productVariantCount = await _variantRepo.Query(asNoTracking: true)
                .CountAsync(v => v.ProductId == variant.ProductId, ct);

            if (productVariantCount > 1)
            {
                var existingProductTypeIds = await (
                    from link in _repo.Query(asNoTracking: true)
                    join pv in _variantRepo.Query(asNoTracking: true)
                        on link.VariantId equals pv.Id
                    join ov in _optionalValueRepo.Query(asNoTracking: true)
                        on link.OptionalValueId equals ov.Id
                    where pv.ProductId == variant.ProductId
                    select ov.OptionTypeId
                ).Distinct().ToListAsync(ct);

                if (existingProductTypeIds.Count > 0 && !existingProductTypeIds.Contains(optionalValue.OptionTypeId))
                {
                    throw new InvalidOperationException(
                        $"ProductId={variant.ProductId} đang sử dụng nhóm OptionType [{string.Join(", ", existingProductTypeIds)}]. " +
                        $"Không thể thêm OptionTypeId={optionalValue.OptionTypeId} khi sản phẩm đã có nhiều biến thể.");
                }
            }

            var entity = input.ToEnity();
            await _repo.AddAsync(entity, ct);
            await _repo.SaveChangesAsync(ct);

            return entity.ToResult();
        }
    }
}
