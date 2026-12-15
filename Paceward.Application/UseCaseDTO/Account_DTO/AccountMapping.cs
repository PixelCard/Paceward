using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.UseCaseDTO.Account_DTO
{
    public static class AccountMapping
    {
        public static AccountOutputDTO ToResult(this Account e)
        {
            var providers = e.AccountLogins
                .Select(x => x.LoginProvider)
                .Distinct()
                .OrderBy(x => x);

            return new AccountOutputDTO(
                e.IDAccount,
                e.Email ?? string.Empty,
                e.IDRole ?? 0,
                e.Role?.TenRole ?? "Customer",
                e.IsLocked,
                string.Join(",", providers),
                e.Customer?.Name ?? e.Email ?? $"Account {e.IDAccount}",
                e.Customer?.sdt,
                !string.IsNullOrWhiteSpace(e.PasswordHash)
            );
        }
    }
}
