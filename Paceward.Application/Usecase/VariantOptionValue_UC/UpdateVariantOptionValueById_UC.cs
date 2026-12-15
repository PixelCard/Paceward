using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.VariantOptionValue_DTO;
using UrbanStep.Application.UseCaseDTO.VariantOptionValue_DTO.UpdateVariantOptionalValue;
using UrbanStep.Domain.Entity.EOptional;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantOptionValue_UC
{
    public sealed class UpdateVariantOptionValueById_UC
    {
        private readonly IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> _repo;
        private readonly IRepository<ProductVariant, int> _variantRepo;
        private readonly IRepository<OptionalValue, int> _optionalValueRepo;

        public UpdateVariantOptionValueById_UC(
            IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> repo,
            IRepository<ProductVariant, int> variantRepo,
            IRepository<OptionalValue, int> optionalValueRepo)
        {
            _repo = repo;
            _variantRepo = variantRepo;
            _optionalValueRepo = optionalValueRepo;
        }

        public async Task<VariantOptionValueOutput_DTO> HandleAsync(UpdateVariantOptionValueById_Input input, CancellationToken ct = default)
        {
            if (input.VariantId <= 0)
                throw new ArgumentException("VariantId không hợp lệ.");

            if (input.OptionalValueId <= 0)
                throw new ArgumentException("OptionalValueId không hợp lệ.");

            if (input.NewVariantId <= 0)
                throw new ArgumentException("NewVariantId không hợp lệ.");

            var entity = await _repo.GetByIdAsync((input.VariantId, input.OptionalValueId), ct);
            if (entity is null)
                throw new KeyNotFoundException("Không tìm thấy liên kết Variant-OptionValue.");

            var currentVariant = await _variantRepo.GetByIdAsync(input.VariantId, ct);
            if (currentVariant is null)
                throw new KeyNotFoundException($"Không tìm thấy VariantId={input.VariantId}.");

            var newVariant = await _variantRepo.GetByIdAsync(input.NewVariantId, ct);
            if (newVariant is null)
                throw new KeyNotFoundException($"Không tìm thấy VariantId={input.NewVariantId}.");

            if (currentVariant.ProductId != newVariant.ProductId)
            {
                throw new InvalidOperationException(
                    $"Không thể chuyển option value sang sản phẩm khác. Product hiện tại={currentVariant.ProductId}, Product đích={newVariant.ProductId}.");
            }

            var optionalValue = await _optionalValueRepo.GetByIdAsync(input.OptionalValueId, ct);
            if (optionalValue is null)
                throw new KeyNotFoundException($"Không tìm thấy OptionalValueId={input.OptionalValueId}.");

            if (input.NewVariantId == input.VariantId)
                return entity.ToResult();

            var existed = await _repo.AnyAsync(
                x => x.VariantId == input.NewVariantId && x.OptionalValueId == input.OptionalValueId,
                ct);
            if (existed)
                throw new InvalidOperationException("Cập nhật VariantId sẽ tạo khóa tổng hợp bị trùng.");

            var productVariantCount = await _variantRepo.Query(asNoTracking: true)
                .CountAsync(v => v.ProductId == newVariant.ProductId, ct);

            if (productVariantCount > 1)
            {
                var existingProductTypeIds = await (
                    from link in _repo.Query(asNoTracking: true)
                    join pv in _variantRepo.Query(asNoTracking: true)
                        on link.VariantId equals pv.Id
                    join ov in _optionalValueRepo.Query(asNoTracking: true)
                        on link.OptionalValueId equals ov.Id
                    where pv.ProductId == newVariant.ProductId
                    select ov.OptionTypeId
                ).Distinct().ToListAsync(ct);

                if (existingProductTypeIds.Count > 0 && !existingProductTypeIds.Contains(optionalValue.OptionTypeId))
                {
                    throw new InvalidOperationException(
                        $"ProductId={newVariant.ProductId} đang sử dụng nhóm OptionType [{string.Join(", ", existingProductTypeIds)}]. " +
                        $"Không thể gán OptionTypeId={optionalValue.OptionTypeId} cho sản phẩm này.");
                }
            }

            entity.VariantId = input.NewVariantId;
            _repo.Update(entity);
            await _repo.SaveChangesAsync(ct);

            return entity.ToResult();
        }
    }
}
