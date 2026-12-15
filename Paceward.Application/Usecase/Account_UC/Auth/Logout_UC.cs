using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Domain.Entity.Token;

namespace UrbanStep.Application.Usecase.Account_UC.Auth
{
    public sealed class Logout_UC
    {
        private readonly IRepository<RefreshToken, Guid> _repoRefreshToken;
        private readonly IAppLogger<Logout_UC> _logger;

        public Logout_UC(
            IRepository<RefreshToken, Guid> repoRefreshToken,
            IAppLogger<Logout_UC> logger)
        {
            _repoRefreshToken = repoRefreshToken;
            _logger = logger;
        }

        public async Task HandleAsync(string rawRefreshToken, CancellationToken ct)
        {
            using var scope = _logger.BeginScope(new Dictionary<string, object?>
            {
                ["module"] = "Auth",
                ["useCase"] = nameof(Logout_UC)
            });

            _logger.LogInformation("Logout flow started.");

            var hash = Sha256(rawRefreshToken);
            var tokenEntity = await _repoRefreshToken.Query()
                .FirstOrDefaultAsync(x => x.Token == hash, ct);

            if (tokenEntity != null)
            {
                tokenEntity.Invalidated = true;
                await _repoRefreshToken.SaveChangesAsync(ct);
                _logger.LogInformation("Refresh token invalidated. TokenId={TokenId}", tokenEntity.Id);
                return;
            }

            _logger.LogInformation("Refresh token not found during logout.");
        }

        private static string Sha256(string input)
        {
            using var sha = SHA256.Create();
            var bytes = sha.ComputeHash(System.Text.Encoding.UTF8.GetBytes(input));
            return Convert.ToHexString(bytes);
        }
    }
}
