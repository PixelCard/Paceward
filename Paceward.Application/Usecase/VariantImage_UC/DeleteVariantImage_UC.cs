using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.VariantImage.DeleteVariantImage;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantImage_UC
{
    public sealed class DeleteVariantImage_UC
    {
        private readonly IRepository<VariantImage, int> _repo;

        public DeleteVariantImage_UC(IRepository<VariantImage, int> repo)
        {
            _repo = repo;
        }

        public async Task<bool> HandleAsync(DeleteVariantImageInput input, CancellationToken ct = default)
        {
            if (input.ID <= 0) throw new ArgumentException("Id không hợp lệ.");

            var entity = await _repo.GetByIdAsync(input.ID, ct);
            if (entity is null) return false;

            _repo.Remove(entity);
            await _repo.SaveChangesAsync(ct);
            return true;
        }
    }
}
