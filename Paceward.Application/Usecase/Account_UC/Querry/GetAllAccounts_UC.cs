using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Account_DTO;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Account_UC.CRUD
{
    public sealed class GetAllAccounts_UC
    {
        private readonly IRepository<Account, int> _repo;

        public GetAllAccounts_UC(IRepository<Account, int> repo)
        {
            _repo = repo;
        }

        public async Task<IReadOnlyList<AccountOutputDTO>> HandleAsync(CancellationToken ct = default)
        {
            var entities = await _repo.Query(asNoTracking: true)
                .Include(x => x.Role)
                .Include(x => x.AccountLogins)
                .Include(x => x.Customer)
                .OrderBy(x => x.IDAccount)
                .ToListAsync(ct);

            return entities.Select(x => x.ToResult()).ToList();
        }
    }
}
