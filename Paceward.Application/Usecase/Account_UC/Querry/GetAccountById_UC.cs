using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Account_DTO;
using UrbanStep.Application.UseCaseDTO.Account_DTO.GetAccountByID;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Account_UC.CRUD
{
    public sealed class GetAccountById_UC
    {
        private readonly IRepository<Account, int> _repo;

        public GetAccountById_UC(IRepository<Account, int> repo)
        {
            _repo = repo;
        }

        public async Task<AccountOutputDTO> HandleAsync(getAccountByID input, CancellationToken ct = default)
        {
            if (input.IDAccount <= 0)
                throw new ArgumentException("IDAccount không hợp lệ.");

            // Include Role để ToResult() có TenRole :contentReference[oaicite:9]{index=9}
            var entity = await _repo.Query(asNoTracking: true)
                .Include(x => x.Role)
                .Include(x => x.AccountLogins)
                .Include(x => x.Customer)
                .FirstOrDefaultAsync(x => x.IDAccount == input.IDAccount, ct);

            if (entity is null)
                throw new KeyNotFoundException($"Không tìm thấy Account với IDAccount = {input.IDAccount}");

            return entity.ToResult();
        }
    }
}
