using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO;
using UrbanStep.Domain.Entity.EOptional;

namespace UrbanStep.Application.Usecase.OptionalValue_UC
{
    public sealed class GetAllOptionalValues_UC
    {
        private readonly IRepository<OptionalValue, int> _repo;

        public GetAllOptionalValues_UC(IRepository<OptionalValue, int> repo)
        {
            _repo = repo;
        }

        public async Task<IReadOnlyList<OptionalValueOutput>> HandleAsync(CancellationToken ct = default)
        {
            var list = await _repo.Query(asNoTracking: true)
                .OrderBy(x => x.OptionTypeId)
                .ThenBy(x => x.SortOrder)
                .Select(x => x.ToResult())
                .ToListAsync(ct);

            return list;
        }
    }
}
