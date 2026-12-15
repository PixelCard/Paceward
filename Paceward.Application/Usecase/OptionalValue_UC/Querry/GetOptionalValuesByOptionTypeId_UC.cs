using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO;
using UrbanStep.Domain.Entity.EOptional;

namespace UrbanStep.Application.Usecase.OptionalValue_UC
{
    public sealed class GetOptionalValuesByOptionTypeId_UC
    {
        private readonly IRepository<OptionalValue, int> _repo;

        public GetOptionalValuesByOptionTypeId_UC(IRepository<OptionalValue, int> repo)
        {
            _repo = repo;
        }

        public async Task<IReadOnlyList<OptionalValueOutput>> HandleAsync(int optionTypeId, CancellationToken ct = default)
        {
            if (optionTypeId <= 0)
                throw new ArgumentException("optionTypeId không hợp lệ.");

            var list = await _repo.Query(asNoTracking: true)
                .Where(x => x.OptionTypeId == optionTypeId)
                .OrderBy(x => x.SortOrder)
                .Select(x => x.ToResult())
                .ToListAsync(ct);

            return list;
        }
    }
}
