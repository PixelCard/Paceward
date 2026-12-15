using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.VariantImage;
using UrbanStep.Application.UseCaseDTO.VariantImage.GetVariantImage;
using UrbanStep.Application.UseCaseDTO.VariantImageDTO;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantImage_UC.Querry
{
    public sealed class GetVariantImageById_UC
    {
        private readonly IRepository<VariantImage, int> _repo;

        public GetVariantImageById_UC(IRepository<VariantImage, int> repo)
        {
            _repo = repo;
        }

        public async Task<VariantImageOutputDTO> HandleAsync(getVariantImagebyIDinput input, CancellationToken ct = default)
        {
            if (input.Id <= 0) throw new ArgumentException("Id không hợp lệ.");

            var entity = await _repo.GetByIdAsync(input.Id, ct);
            if (entity is null)
                throw new KeyNotFoundException($"Không tìm thấy VariantImage với Id = {input.Id}");

            return entity.ToResult();
        }
    }
}
