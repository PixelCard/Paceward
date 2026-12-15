using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.VariantImage.SharedVariantImage;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantImage_UC
{
    public sealed class DeleteSharedVariantImage_UC
    {
        private readonly IRepository<VariantImage, int> _repo;

        public DeleteSharedVariantImage_UC(IRepository<VariantImage, int> repo)
        {
            _repo = repo;
        }

        public async Task<SharedVariantImageDeleteOutputDTO> HandleAsync(
            int id,
            CancellationToken ct = default)
        {
            if (id <= 0) throw new ArgumentException("Id khong hop le.");

            var anchor = await _repo.GetByIdAsync(id, ct);
            if (anchor is null)
                throw new KeyNotFoundException($"Khong tim thay VariantImage voi Id={id}.");

            if (!anchor.OptionalValueId.HasValue || anchor.OptionalValueId.Value <= 0)
            {
                throw new InvalidOperationException(
                    "Anh nay khong co OptionalValueId, khong the xoa theo che do dung chung.");
            }

            var rowsToDelete = await _repo.Query(asNoTracking: false)
                .Where(x =>
                    x.ProductId == anchor.ProductId &&
                    x.OptionalValueId == anchor.OptionalValueId &&
                    x.Url == anchor.Url)
                .ToListAsync(ct);

            if (rowsToDelete.Count == 0)
            {
                return new SharedVariantImageDeleteOutputDTO(DeletedCount: 0);
            }

            _repo.RemoveRange(rowsToDelete);
            await _repo.SaveChangesAsync(ct);

            return new SharedVariantImageDeleteOutputDTO(
                DeletedCount: rowsToDelete.Count
            );
        }
    }
}
