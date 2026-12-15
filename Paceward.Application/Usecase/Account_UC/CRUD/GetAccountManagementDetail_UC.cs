using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Management;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Account_UC.CRUD
{
    public sealed class GetAccountManagementDetail_UC
    {
        private readonly IRepository<Account, int> _repo;

        public GetAccountManagementDetail_UC(IRepository<Account, int> repo)
        {
            _repo = repo;
        }

        public async Task<AccountManagementDetailDTO> HandleAsync(int accountId, CancellationToken ct = default)
        {
            var entity = await _repo.Query(asNoTracking: true)
                .Include(x => x.Role)
                .Include(x => x.AccountLogins)
                .Include(x => x.Customer)
                .FirstOrDefaultAsync(x => x.IDAccount == accountId, ct)
                ?? throw new KeyNotFoundException($"Khong tim thay Account voi IDAccount = {accountId}");

            return new AccountManagementDetailDTO(
                entity.IDAccount,
                entity.Email ?? string.Empty,
                entity.IDRole ?? 0,
                entity.Role?.TenRole ?? "Customer",
                entity.IsLocked,
                string.Join(",", entity.AccountLogins.Select(x => x.LoginProvider).Distinct().OrderBy(x => x)),
                !string.IsNullOrWhiteSpace(entity.PasswordHash),
                entity.Customer?.Name ?? string.Empty,
                entity.Customer?.sdt,
                entity.Customer?.address ?? string.Empty,
                entity.Customer?.AddressLine2,
                entity.Customer?.Date,
                entity.Customer?.Rank,
                entity.Customer?.MemberPoint
            );
        }
    }
}
