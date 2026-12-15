using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Category_DTO;
using UrbanStep.Domain.Entity.ECategory;

namespace UrbanStep.Application.Usecase.Category_UC
{
    public sealed class GetAllCategories_UC
    {
        private readonly IRepository<Accessories, long> _repo;

        public GetAllCategories_UC(IRepository<Accessories, long> repo)
        {
            _repo = repo;
        }

        public async Task<List<CategoryOutput>> HandleAsync(CancellationToken ct = default)
        {
            var list = await _repo
                .Query(asNoTracking: true)
                .OrderBy(x => x.Name)
                .ToListAsync(ct);

            return list.Select(x => x.ToResult()).ToList();
        }
    }
}
