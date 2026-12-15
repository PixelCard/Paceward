using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.VariantImage;
using UrbanStep.Application.UseCaseDTO.VariantImageDTO;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantImage_UC.Querry
{
    public sealed class GetVariantImagesByVariantId_UC
    {
        private readonly IRepository<VariantImage, int> _repo;
        private readonly IRepository<ProductVariant, int> _variantRepo;

        public GetVariantImagesByVariantId_UC(
            IRepository<VariantImage, int> repo,
            IRepository<ProductVariant, int> variantRepo)
        {
            _repo = repo;
            _variantRepo = variantRepo;
        }

        public async Task<IReadOnlyList<VariantImageOutputDTO>> HandleAsync(int variantId, CancellationToken ct = default)
        {
            if (variantId <= 0) throw new ArgumentException("VariantId khong hop le.");

            var variant = await _variantRepo.GetByIdAsync(variantId, ct);
            if (variant is null)
                throw new KeyNotFoundException($"Khong tim thay VariantId={variantId}.");

            var list = await _repo.Query(asNoTracking: true)
                .Where(x => x.VariantId == variantId)
                .OrderBy(x => x.SortOrder)
                .ThenBy(x => x.Id)
                .Select(x => x.ToResult())
                .ToListAsync(ct);

            return list;
        }
    }
}
