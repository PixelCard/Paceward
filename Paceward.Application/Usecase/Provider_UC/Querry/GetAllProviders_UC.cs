using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Provider_DTO;
using UrbanStep.Domain.Entity.EProvider;

namespace UrbanStep.Application.Usecase.Provider_UC
{
    public sealed class GetAllProviders_UC
    {
        private readonly IRepository<Provider, long> _repo;

        public GetAllProviders_UC(IRepository<Provider, long> repo) => _repo = repo;

        public async Task<List<ProviderOutput>> HandleAsync(CancellationToken ct = default)
        {
            var list = await _repo.Query(asNoTracking: true).ToListAsync(ct);
            return list.Select(x => x.ToResult()).ToList();
        }
    }
}
