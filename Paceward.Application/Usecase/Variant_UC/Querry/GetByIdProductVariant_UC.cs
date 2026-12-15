using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO;
using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO.GetByIdDTO;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.Usecase.ProductVariant_UC
{
    public sealed class GetByIdProductVariant_UC
    {
        private readonly IRepository<ProductVariant, int> _repo;

        public GetByIdProductVariant_UC(IRepository<ProductVariant, int> repo) => _repo = repo;

        public async Task<ProductVariantOutput> HandleAsync(GetById_ProductVariant_DTOcs input, CancellationToken ct = default)
        {
            if (input.id <= 0) throw new ArgumentException("Id không hợp lệ.");

            var entity = await _repo.GetByIdAsync(input.id, ct);

            if (entity == null)
                throw new KeyNotFoundException($"Không tìm thấy Variant với Id {input.id}");
            return entity.ToResult();
        }
    }
}
