using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Account_DTO;
using UrbanStep.Application.UseCaseDTO.Account_DTO.GetAccountByRole;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Account_UC
{
    public sealed class GetAccountsByRole_UC
    {
        private readonly IRepository<Account, int> _repo;

        public GetAccountsByRole_UC(IRepository<Account, int> repo)
        {
            _repo = repo;
        }

        public async Task<IReadOnlyList<AccountOutputDTO>> HandleAsync(GetAccountByRoleOutputDTO input, CancellationToken ct = default)
        {
            if (input.IDRole <= 0)
                throw new ArgumentException("IDRole không hợp lệ.");

            var entities = await _repo.Query(asNoTracking: true)
                .Include(x => x.Role)
                .Include(x => x.AccountLogins)
                .Include(x => x.Customer)
                .Where(x => x.IDRole == input.IDRole)
                .OrderBy(x => x.IDAccount)
                .ToListAsync(ct);

            return entities.Select(x => x.ToResult()).ToList();
        }
    }
}
