using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.VariantImage;
using UrbanStep.Application.UseCaseDTO.VariantImageDTO;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantImage_UC.Querry
{
    public sealed class GetSharedVariantImagesByOptionValue_UC
    {
        private readonly IRepository<VariantImage, int> _repo;
        private readonly IRepository<ProductVariant, int> _variantRepo;
        private readonly IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> _variantOptionValueRepo;

        public GetSharedVariantImagesByOptionValue_UC(
            IRepository<VariantImage, int> repo,
            IRepository<ProductVariant, int> variantRepo,
            IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> variantOptionValueRepo)
        {
            _repo = repo;
            _variantRepo = variantRepo;
            _variantOptionValueRepo = variantOptionValueRepo;
        }

        public async Task<IReadOnlyList<VariantImageOutputDTO>> HandleAsync(
            int variantId,
            int optionalValueId,
            CancellationToken ct = default)
        {
            if (variantId <= 0) throw new ArgumentException("VariantId khong hop le.");
            if (optionalValueId <= 0) throw new ArgumentException("OptionalValueId khong hop le.");

            var variant = await _variantRepo.GetByIdAsync(variantId, ct);
            if (variant is null)
                throw new KeyNotFoundException($"Khong tim thay VariantId={variantId}.");

            var productId = variant.ProductId;

            var isLinkedToProduct = await (
                from link in _variantOptionValueRepo.Query(asNoTracking: true)
                join pv in _variantRepo.Query(asNoTracking: true)
                    on link.VariantId equals pv.Id
                where pv.ProductId == productId
                    && link.OptionalValueId == optionalValueId
                select link
            ).AnyAsync(ct);

            if (!isLinkedToProduct)
            {
                throw new InvalidOperationException(
                    "OptionalValue chua duoc gan cho product nay, khong the lay thu vien anh dung chung.");
            }

            var rows = await _repo.Query(asNoTracking: true)
                .Where(x => x.ProductId == productId && x.OptionalValueId == optionalValueId)
                .OrderBy(x => x.SortOrder)
                .ThenBy(x => x.Id)
                .ToListAsync(ct);

            var seenUrls = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            var result = new List<VariantImageOutputDTO>();

            foreach (var row in rows)
            {
                var url = (row.Url ?? string.Empty).Trim();
                if (string.IsNullOrWhiteSpace(url)) continue;
                if (!seenUrls.Add(url)) continue;
                result.Add(row.ToResult());
            }

            return result;
        }
    }
}
