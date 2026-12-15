using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Provider_DTO;
using UrbanStep.Application.UseCaseDTO.Provider_DTO.getById;
using UrbanStep.Domain.Entity.EProvider;

namespace UrbanStep.Application.Usecase.Provider_UC
{
    public sealed class GetProviderById_UC
    {
        private readonly IRepository<Provider, long> _repo;

        public GetProviderById_UC(IRepository<Provider, long> repo) => _repo = repo;

        public async Task<ProviderOutput?> HandleAsync(ProviderGetByIdInput input, CancellationToken ct = default)
        {
            var entity = await _repo.GetByIdAsync(input.ProviderID, ct);
            return entity?.ToResult();
        }
    }
}
