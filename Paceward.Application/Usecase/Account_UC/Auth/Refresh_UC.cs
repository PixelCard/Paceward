using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Sercurity.JWT.Interface;
using UrbanStep.Application.Sercurity.Refresh_Token.DTO.Hash;
using UrbanStep.Application.Sercurity.Refresh_Token.DTO.Result;
using UrbanStep.Domain.Entity.EAccount;
using UrbanStep.Domain.Entity.Token;

namespace UrbanStep.Application.Usecase.Account_UC.Auth
{
    public sealed class Refresh_UC
    {
        private readonly IRepository<RefreshToken, Guid> _repoRefreshToken;
        private readonly IRepository<Account, int> _repoAccount;
        private readonly IJwtTokenGenerator _jwtGenerator;

        public Refresh_UC(
        IRepository<RefreshToken, Guid> repoRefreshToken,
        IRepository<Account, int> repoAccount,
        IJwtTokenGenerator jwtGenerator)
        {
            _repoRefreshToken = repoRefreshToken;
            _repoAccount = repoAccount;
            _jwtGenerator = jwtGenerator;
        }

        public async Task<RefreshTokenResult?> HandleAsync(string refreshTokenRaw, CancellationToken ct)
        {
            if (string.IsNullOrWhiteSpace(refreshTokenRaw)) return null;

            var now = DateTime.UtcNow;

            var hash = RefreshTokenHash.Sha256Hex(refreshTokenRaw);

            var tokenRow = await _repoRefreshToken.Query(asNoTracking: false)
                .FirstOrDefaultAsync(x =>
                    x.Token == hash &&
                    x.Invalidated == false &&
                    x.Used == false &&
                    x.ExpiryDate > now, ct);

            if (tokenRow == null) return null;

            // Load account để generate jwt
            var account = await _repoAccount.Query(asNoTracking: true)
                .Include(x => x.Role)
                .FirstOrDefaultAsync(x => x.IDAccount == tokenRow.AccountId, ct);

            if (account == null) return null;

            var identity = !string.IsNullOrWhiteSpace(account.Email)
                ? account.Email
                : $"account_{account.IDAccount}";

            // 1) đánh dấu refresh token cũ đã dùng (rotate)
            tokenRow.Used = true;

            // 2) cấp access token mới + jti mới
            var jwt = _jwtGenerator.GenerateWithJti(account);

            // 3) tạo refresh token mới
            var newRefreshRaw = RefreshTokenHash.GenerateRaw();

            var newRefreshHash = RefreshTokenHash.Sha256Hex(newRefreshRaw);

            var exp = now.AddDays(7);

            var newEntity = new RefreshToken
            {
                Id = Guid.NewGuid(),
                Token = newRefreshHash,
                JwtId = jwt.Jti,
                CreationDate = now,
                ExpiryDate = exp,
                Used = false,
                Invalidated = false,
                AccountId = account.IDAccount
            };

            await _repoRefreshToken.AddAsync(newEntity, ct);

            // Lưu cả 2 thay đổi 1 lần
            await _repoRefreshToken.SaveChangesAsync(ct);

            return new RefreshTokenResult(jwt.AccessToken, newRefreshRaw, account.Role?.TenRole ?? "Customer", !string.IsNullOrWhiteSpace(identity) ? identity : "UnknownUser", exp);
        }
    }
}
