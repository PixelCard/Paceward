using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Sercurity.JWT.Interface;
using UrbanStep.Application.Common.Excecption;
using UrbanStep.Application.Services.Facebook.Interfaces;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Facebook_Login;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Google_Login;
using UrbanStep.Domain.Entity.EAccount;
using UrbanStep.Domain.Entity.EAccount.Patterns.Factory;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.Token;

namespace UrbanStep.Application.Usecase.Account_UC.Auth
{
    public sealed class FacebookLogin_UC
    {
        private readonly IRepository<Account, int> _repoAccount;
        private readonly IRepository<AccountLogin, string> _repoAccountLogin;
        private readonly IRepository<RefreshToken, Guid> _repoRefreshToken;
        private readonly IRepository<Customer, int> _repoCustomer;
        private readonly IJwtTokenGenerator _jwtGenerator;
        private readonly IUnitOfWorkApplication _unitOfWork;
        private readonly IFacebookAuthService _facebookService;
        private readonly AccountFactory _accountFactory;
        private readonly IAppLogger<FacebookLogin_UC> _logger;

        public FacebookLogin_UC(
            IRepository<Account, int> repoAccount,
            IRepository<AccountLogin, string> repoAccountLogin,
            IRepository<RefreshToken, Guid> repoRefreshToken,
            IRepository<Customer, int> repoCustomer,
            IJwtTokenGenerator jwtGenerator,
            IUnitOfWorkApplication unitOfWork,
            IFacebookAuthService facebookService,
            AccountFactory accountFactory,
            IAppLogger<FacebookLogin_UC> logger)
        {
            _repoAccount = repoAccount;
            _repoAccountLogin = repoAccountLogin;
            _repoRefreshToken = repoRefreshToken;
            _repoCustomer = repoCustomer;
            _jwtGenerator = jwtGenerator;
            _unitOfWork = unitOfWork;
            _facebookService = facebookService;
            _accountFactory = accountFactory;
            _logger = logger;
        }

        public async Task<LoginOutputDTO> HandleAsync(FacebookLoginInputDTO input, CancellationToken ct)
        {
            using var scope = _logger.BeginScope(new Dictionary<string, object?>
            {
                ["module"] = "Auth",
                ["useCase"] = nameof(FacebookLogin_UC),
                ["provider"] = "Facebook"
            });

            _logger.LogInformation("Facebook login flow started.");

            var fbInfo = await _facebookService.GetUserInfoAsync(input.AccessToken);
            var now = DateTime.UtcNow;

            var providerKey = fbInfo.FacebookId;
            var normalizedEmail = NormalizeEmail(fbInfo.Email);
            var createEmail = normalizedEmail ?? $"{providerKey}@temp.urbanstep";

            await _unitOfWork.BeginTransactionAsync(ct);
            try
            {
                var account = await FindAccountAsync(
                    provider: LoginProviders.Facebook,
                    providerKey: providerKey,
                    email: normalizedEmail,
                    ct: ct);

                if (account == null)
                {
                    account = _accountFactory.Create(LoginMethodName.Facebook, createEmail, idRole: 2);

                    await _repoAccount.AddAsync(account, ct);
                    await _unitOfWork.SaveChangesAsync(ct);

                    await _repoAccountLogin.AddAsync(new AccountLogin
                    {
                        LoginProvider = LoginProviders.Facebook,
                        ProviderKey = providerKey,
                        IDAccount = account.IDAccount,
                        LinkedAt = now
                    }, ct);

                    var customer = Customer.create(
                        img: fbInfo.AvatarUrl,
                        name: $"{fbInfo.FirstName} {fbInfo.LastName}".Trim(),
                        description: "Facebook Login",
                        address: "Dang cap nhat",
                        sdt: string.Empty,
                        date: now,
                        idAccount: account.IDAccount
                    );

                    await _repoCustomer.AddAsync(customer, ct);
                    await _unitOfWork.SaveChangesAsync(ct);

                    _logger.LogInformation("Facebook login created new account. AccountId={AccountId}", account.IDAccount);
                }
                else
                {
                    ValidateLock(account, now);

                    if (!string.IsNullOrWhiteSpace(normalizedEmail) && account.Email != normalizedEmail)
                    {
                        account.Email = normalizedEmail;
                        _repoAccount.Update(account);
                    }

                    var hasLogin = account.AccountLogins.Any(x =>
                        x.LoginProvider == LoginProviders.Facebook &&
                        x.ProviderKey == providerKey);

                    if (!hasLogin)
                    {
                        var linkedToAnotherAccount = await _repoAccountLogin.AnyAsync(
                            x => x.LoginProvider == LoginProviders.Facebook && x.ProviderKey == providerKey,
                            ct);

                        if (linkedToAnotherAccount)
                        {
                            throw new InvalidOperationException("Facebook login da duoc lien ket voi tai khoan khac.");
                        }

                        await _repoAccountLogin.AddAsync(new AccountLogin
                        {
                            LoginProvider = LoginProviders.Facebook,
                            ProviderKey = providerKey,
                            IDAccount = account.IDAccount,
                            LinkedAt = now
                        }, ct);
                    }

                    await _unitOfWork.SaveChangesAsync(ct);
                    _logger.LogInformation("Facebook login matched existing account. AccountId={AccountId}", account.IDAccount);
                }

                var jwt = _jwtGenerator.GenerateWithJti(account);
                var rawRefresh = GenerateRefreshTokenString();
                var refreshHash = Sha256(rawRefresh);

                var refreshEntity = new RefreshToken
                {
                    Id = Guid.NewGuid(),
                    JwtId = jwt.Jti,
                    Token = refreshHash,
                    CreationDate = now,
                    ExpiryDate = now.AddDays(7),
                    Used = false,
                    Invalidated = false,
                    AccountId = account.IDAccount
                };

                await _repoRefreshToken.AddAsync(refreshEntity, ct);
                await _unitOfWork.SaveChangesAsync(ct);
                await _unitOfWork.CommitAsync(ct);

                _logger.LogInformation("Facebook login succeeded. AccountId={AccountId}", account.IDAccount);

                return new LoginOutputDTO(
                    AccessToken: jwt.AccessToken,
                    RefreshTokenRaw: rawRefresh,
                    RefreshExpiresAt: refreshEntity.ExpiryDate,
                    AccountId: account.IDAccount,
                    Email: account.Email ?? createEmail,
                    RoleName: account.Role?.TenRole ?? "Customer",
                    Avatar: account.Customer?.IMG ?? fbInfo.AvatarUrl ?? string.Empty
                );
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(ex, "Facebook login business validation failed.");
                await _unitOfWork.RollbackAsync(ct);
                throw;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Facebook login failed unexpectedly.");
                await _unitOfWork.RollbackAsync(ct);
                throw;
            }
        }

        private async Task<Account?> FindAccountAsync(string provider, string providerKey, string? email, CancellationToken ct)
        {
            var existingLogin = await _repoAccountLogin.Query()
                .FirstOrDefaultAsync(x => x.LoginProvider == provider && x.ProviderKey == providerKey, ct);

            if (existingLogin != null)
            {
                return await _repoAccount.Query(asNoTracking: false)
                    .Include(x => x.Role)
                    .Include(x => x.Customer)
                    .Include(x => x.AccountLogins)
                    .FirstOrDefaultAsync(x => x.IDAccount == existingLogin.IDAccount, ct);
            }

            if (!string.IsNullOrWhiteSpace(email))
            {
                return await _repoAccount.Query(asNoTracking: false)
                    .Include(x => x.Role)
                    .Include(x => x.Customer)
                    .Include(x => x.AccountLogins)
                    .FirstOrDefaultAsync(x => x.Email == email, ct);
            }

            return null;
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

        private static string? NormalizeEmail(string? email)
        {
            if (string.IsNullOrWhiteSpace(email))
            {
                return null;
            }

            return email.Trim().ToLowerInvariant();
        }

        private static string GenerateRefreshTokenString()
        {
            var randomNumber = new byte[32];
            using var rng = RandomNumberGenerator.Create();
            rng.GetBytes(randomNumber);
            return Convert.ToBase64String(randomNumber);
        }

        private static string Sha256(string input)
        {
            using var sha = SHA256.Create();
            var bytes = sha.ComputeHash(System.Text.Encoding.UTF8.GetBytes(input));
            return Convert.ToHexString(bytes);
        }
    }
}
