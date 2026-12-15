using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO;
using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO.GetByIdOptionalValue_DTO;
using UrbanStep.Domain.Entity.EOptional;

namespace UrbanStep.Application.Usecase.OptionalValue_UC
{
    public sealed class GetOptionalValueById_UC
    {
        private readonly IRepository<OptionalValue, int> _repo;

        public GetOptionalValueById_UC(IRepository<OptionalValue, int> repo)
        {
            _repo = repo;
        }

        public async Task<OptionalValueOutput> HandleAsync(GetByIdOptionalValueInput input, CancellationToken ct = default)
        {
            if (input.Id <= 0)
                throw new ArgumentException("Id không hợp lệ.");

            var entity = await _repo.GetByIdAsync(input.Id, ct);
            if (entity is null)
                throw new KeyNotFoundException($"Không tìm thấy OptionalValue với Id = {input.Id}");

            return entity.ToResult();
        }
    }
}
    