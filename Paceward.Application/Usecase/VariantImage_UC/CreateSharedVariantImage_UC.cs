using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Upload_File;
using UrbanStep.Application.UseCaseDTO.NewFolder;
using UrbanStep.Application.UseCaseDTO.VariantImage.SharedVariantImage;
using UrbanStep.Application.UseCaseDTO.VariantImageDTO;
using UrbanStep.Domain.Entity.EOptional;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantImage_UC
{
    public sealed class CreateSharedVariantImage_UC
    {
        private readonly IRepository<VariantImage, int> _repo;
        private readonly IRepository<OptionalValue, int> _optionalValueRepo;
        private readonly IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> _variantOptionValueRepo;
        private readonly IRepository<ProductVariant, int> _variantRepo;
        private readonly IFileStorage _fileStorage;

        public CreateSharedVariantImage_UC(
            IRepository<VariantImage, int> repo,
            IRepository<OptionalValue, int> optionalValueRepo,
            IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> variantOptionValueRepo,
            IRepository<ProductVariant, int> variantRepo,
            IFileStorage fileStorage)
        {
            _repo = repo;
            _optionalValueRepo = optionalValueRepo;
            _variantOptionValueRepo = variantOptionValueRepo;
            _variantRepo = variantRepo;
            _fileStorage = fileStorage;
        }

        public async Task<SharedVariantImageCreateOutputDTO> HandleAsync(
            VariantImageInputDTO input,
            CancellationToken ct = default)
        {
            if (input.VariantId <= 0)
                throw new ArgumentException("VariantId khong hop le.");

            if (!input.OptionalValueId.HasValue || input.OptionalValueId.Value <= 0)
                throw new ArgumentException("OptionalValueId khong hop le.");

            if (input.SortOrder < 0)
                throw new ArgumentException("SortOrder khong duoc am.");

            var anchorVariant = await _variantRepo.GetByIdAsync(input.VariantId, ct);
            if (anchorVariant is null)
                throw new KeyNotFoundException($"Khong tim thay VariantId={input.VariantId}.");

            var productId = anchorVariant.ProductId;
            var optionalValueId = input.OptionalValueId.Value;

            var optionalValueExists = await _optionalValueRepo.AnyAsync(
                x => x.Id == optionalValueId,
                ct);
            if (!optionalValueExists)
                throw new KeyNotFoundException($"Khong tim thay OptionalValueId={optionalValueId}.");

            var targetVariantIds = await (
                from link in _variantOptionValueRepo.Query(asNoTracking: true)
                join pv in _variantRepo.Query(asNoTracking: true)
                    on link.VariantId equals pv.Id
                where pv.ProductId == productId
                    && link.OptionalValueId == optionalValueId
                select link.VariantId
            )
            .Distinct()
            .ToListAsync(ct);

            if (targetVariantIds.Count == 0)
            {
                throw new InvalidOperationException(
                    "OptionalValue chua duoc gan cho product nay, khong the tao anh dung chung.");
            }

            string finalUrl;
            if (input.ImageFile != null && input.ImageFile.Length > 0)
            {
                finalUrl = await _fileStorage.SaveVariantImageAsync(input.VariantId, input.ImageFile, ct);
            }
            else if (!string.IsNullOrWhiteSpace(input.Url))
            {
                finalUrl = input.Url.Trim();
            }
            else
            {
                throw new ArgumentException("Ban phai chon File anh hoac nhap URL.");
            }

            var existingVariantIds = await _repo.Query(asNoTracking: true)
                .Where(x =>
                    x.ProductId == productId &&
                    x.OptionalValueId == optionalValueId &&
                    x.Url == finalUrl)
                .Select(x => x.VariantId)
                .ToListAsync(ct);
            var existingVariantIdSet = new HashSet<int>(existingVariantIds);

            var newEntities = new List<VariantImage>();
            var skippedCount = 0;
            foreach (var targetVariantId in targetVariantIds)
            {
                if (existingVariantIdSet.Contains(targetVariantId))
                {
                    skippedCount += 1;
                    continue;
                }

                var entity = VariantImage.Create(
                    productId,
                    targetVariantId,
                    path: finalUrl,
                    url: finalUrl,
                    input.SortOrder,
                    input.DescriptionImg,
                    optionalValueId);

                newEntities.Add(entity);
            }

            if (newEntities.Count > 0)
            {
                await _repo.AddRangeAsync(newEntities, ct);
                await _repo.SaveChangesAsync(ct);
            }

            return new SharedVariantImageCreateOutputDTO(
                CreatedCount: newEntities.Count,
                SkippedCount: skippedCount,
                Items: newEntities.Select(x => x.ToResult()).ToList()
            );
        }
    }
}
