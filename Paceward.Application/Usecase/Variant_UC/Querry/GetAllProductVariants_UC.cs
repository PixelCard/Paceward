using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.Usecase.ProductVariant_UC
{
    public sealed class GetAllProductVariants_UC
    {
        private readonly IRepository<ProductVariant, int> _repo;

        public GetAllProductVariants_UC(IRepository<ProductVariant, int> repo) => _repo = repo;

        public async Task<List<ProductVariantOutput>> HandleAsync(long? productId, CancellationToken ct = default)
        {
            var q = _repo.Query(asNoTracking: true);

            if (productId.HasValue)
            {
                if (productId.Value <= 0)
                    throw new ArgumentException("ProductId không hợp lệ.");

                q = q.Where(v => v.ProductId == productId.Value);
            }

            var list = await q
                .OrderByDescending(v => v.Id)
                .ToListAsync(ct);

            return list.Select(x => x.ToResult()).ToList();
        }
    }
}
