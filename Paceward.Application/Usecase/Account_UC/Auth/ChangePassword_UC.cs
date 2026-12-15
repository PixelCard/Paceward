using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Auth;
using UrbanStep.Application.Usecase.Account_UC.Helpers;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Account_UC.Auth
{
    public sealed class ChangePassword_UC
    {
        private readonly IRepository<Account, int> _repo;
        private readonly ICurrentUser _currentUser;
        private readonly IPasswordHasher<Account> _passwordHasher;

        public ChangePassword_UC(
            IRepository<Account, int> repo,
            ICurrentUser currentUser,
            IPasswordHasher<Account> passwordHasher)
        {
            _repo = repo;
            _currentUser = currentUser;
            _passwordHasher = passwordHasher;
        }

        public async Task HandleAsync(ChangePasswordRequestDTO input, CancellationToken ct = default)
        {
            AccountAuthHelper.ValidatePassword(input.NewPassword, nameof(input.NewPassword));

            var account = await _repo.Query(asNoTracking: false)
                .FirstOrDefaultAsync(x => x.IDAccount == _currentUser.UserId, ct)
                ?? throw new KeyNotFoundException("Khong tim thay tai khoan.");

            if (string.IsNullOrWhiteSpace(account.PasswordHash))
                throw new InvalidOperationException("Tai khoan nay chua co mat khau local. Vui long dung set-password.");

            var verify = _passwordHasher.VerifyHashedPassword(account, account.PasswordHash, input.OldPassword ?? string.Empty);
            if (verify == PasswordVerificationResult.Failed)
                throw new InvalidOperationException("Mat khau cu khong dung.");

            account.PasswordHash = _passwordHasher.HashPassword(account, input.NewPassword);
            _repo.Update(account);
            await _repo.SaveChangesAsync(ct);
        }
    }
}
