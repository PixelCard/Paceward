using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Common.Excecption;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Sercurity.JWT.Interface;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Auth;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Google_Login;
using UrbanStep.Application.Usecase.Account_UC.Helpers;
using UrbanStep.Domain.Entity.EAccount;
using UrbanStep.Domain.Entity.Token;

namespace UrbanStep.Application.Usecase.Account_UC.Auth
{
    public sealed class LocalLogin_UC
    {
        private readonly IRepository<Account, int> _repoAccount;
        private readonly IRepository<RefreshToken, Guid> _repoRefreshToken;
        private readonly IJwtTokenGenerator _jwtGenerator;
        private readonly IPasswordHasher<Account> _passwordHasher;
        private readonly IUnitOfWorkApplication _unitOfWork;
        private readonly IAppLogger<LocalLogin_UC> _logger;

        public LocalLogin_UC(
            IRepository<Account, int> repoAccount,
            IRepository<RefreshToken, Guid> repoRefreshToken,
            IJwtTokenGenerator jwtGenerator,
            IPasswordHasher<Account> passwordHasher,
            IUnitOfWorkApplication unitOfWork,
            IAppLogger<LocalLogin_UC> logger)
        {
            _repoAccount = repoAccount;
            _repoRefreshToken = repoRefreshToken;
            _jwtGenerator = jwtGenerator;
            _passwordHasher = passwordHasher;
            _unitOfWork = unitOfWork;
            _logger = logger;
        }

        public async Task<LoginOutputDTO> HandleAsync(LocalLoginRequestDTO input, CancellationToken ct = default)
        {
            var email = AccountAuthHelper.NormalizeEmail(input.Email);
            var password = input.Password ?? string.Empty;
            var now = DateTime.UtcNow;

            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
                throw new InvalidOperationException("Email hoac mat khau khong dung.");

            await _unitOfWork.BeginTransactionAsync(ct);
            try
            {
                var account = await _repoAccount.Query(asNoTracking: false)
                    .Include(x => x.Role)
                    .Include(x => x.Customer)
                    .FirstOrDefaultAsync(x => x.Email == email, ct);

                if (account is null || string.IsNullOrWhiteSpace(account.PasswordHash))
                    throw new InvalidOperationException("Email hoac mat khau khong dung.");

                ValidateLock(account, now);

                var verify = _passwordHasher.VerifyHashedPassword(account, account.PasswordHash, password);
                if (verify == PasswordVerificationResult.Failed)
                    throw new InvalidOperationException("Email hoac mat khau khong dung.");

                if (verify == PasswordVerificationResult.SuccessRehashNeeded)
                {
                    account.PasswordHash = _passwordHasher.HashPassword(account, password);
                    _repoAccount.Update(account);
                }

                var jwt = _jwtGenerator.GenerateWithJti(account);
                var rawRefresh = AccountAuthHelper.GenerateRefreshTokenString();
                var refreshEntity = new RefreshToken
                {
                    Id = Guid.NewGuid(),
                    JwtId = jwt.Jti,
                    Token = AccountAuthHelper.Sha256(rawRefresh),
                    CreationDate = now,
                    ExpiryDate = now.AddDays(7),
                    Used = false,
                    Invalidated = false,
                    AccountId = account.IDAccount
                };

                await _repoRefreshToken.AddAsync(refreshEntity, ct);
                await _unitOfWork.SaveChangesAsync(ct);
                await _unitOfWork.CommitAsync(ct);

                return new LoginOutputDTO(
                    jwt.AccessToken,
                    rawRefresh,
                    refreshEntity.ExpiryDate,
                    account.IDAccount,
                    account.Email ?? string.Empty,
                    account.Role?.TenRole ?? "Customer",
                    account.Customer?.IMG ?? string.Empty);
            }
            catch
            {
                await _unitOfWork.RollbackAsync(ct);
                throw;
            }
        }

        private static void ValidateLock(Account account, DateTime now)
        {
            if (account.IsLocked &&
                account.LockedUntilUtc.HasValue &&
                account.LockedUntilUtc.Value > now)
            {
                throw new AccountLockedException(account.LockedUntilUtc.Value);
            }
        }
    }
}
