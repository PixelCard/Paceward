using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Upload_File;
using UrbanStep.Application.UseCaseDTO.NewFolder;
using UrbanStep.Application.UseCaseDTO.VariantImage;
using UrbanStep.Application.UseCaseDTO.VariantImageDTO;
using UrbanStep.Domain.Entity.EOptional;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantImage_UC
{
    public sealed class CreateVariantImage_UC
    {
        private readonly IRepository<VariantImage, int> _repo;
        private readonly IRepository<OptionalValue, int> _optionalValueRepo;
        private readonly IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> _variantOptionValueRepo;
        private readonly IRepository<ProductVariant, int> _variantRepo;
        private readonly IFileStorage _fileStorage;

        public CreateVariantImage_UC(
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

        public async Task<VariantImageOutputDTO> HandleAsync(VariantImageInputDTO input, CancellationToken ct = default)
        {
            if (input.VariantId <= 0)
                throw new ArgumentException("VariantId khong hop le.");

            var variant = await _variantRepo.GetByIdAsync(input.VariantId, ct);
            if (variant is null)
                throw new KeyNotFoundException($"Khong tim thay VariantId={input.VariantId}.");

            var productId = variant.ProductId;

            if (input.OptionalValueId.HasValue)
            {
                if (input.OptionalValueId.Value <= 0)
                    throw new ArgumentException("OptionalValueId khong hop le.");

                bool optionalValueExists = await _optionalValueRepo.AnyAsync(
                    x => x.Id == input.OptionalValueId.Value,
                    ct);

                if (!optionalValueExists)
                    throw new KeyNotFoundException($"Khong tim thay OptionalValueId={input.OptionalValueId.Value}.");

                bool linkExists = await (
                    from link in _variantOptionValueRepo.Query(asNoTracking: true)
                    join pv in _variantRepo.Query(asNoTracking: true)
                        on link.VariantId equals pv.Id
                    where pv.ProductId == productId
                        && link.OptionalValueId == input.OptionalValueId.Value
                    select link
                ).AnyAsync(ct);

                if (!linkExists)
                    throw new InvalidOperationException(
                        "OptionalValue chua duoc gan cho product nay, khong the gan anh theo option.");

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

            bool existed = await _repo.AnyAsync(
                x => x.ProductId == productId
                    && x.VariantId == input.VariantId
                    && x.OptionalValueId == input.OptionalValueId
                    && x.Url == finalUrl,
                ct);

            if (existed)
                throw new InvalidOperationException("Anh nay da ton tai trong cung variant va option.");

            var entity = VariantImage.Create(
                productId,
                input.VariantId,
                path: finalUrl,
                url: finalUrl,
                input.SortOrder,
                input.DescriptionImg,
                input.OptionalValueId);

            await _repo.AddAsync(entity, ct);
            await _repo.SaveChangesAsync(ct);

            return entity.ToResult();
        }
    }
}
