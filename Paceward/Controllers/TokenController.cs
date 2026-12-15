using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.Usecase.Account_UC.Auth;
using UrbanStep.Infrastructure.Repositories.CleanUpRefreshToken;

namespace UrbanStep.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TokenController : ControllerBase
    {
        private readonly Refresh_UC _refreshUC;

        private readonly CleanupRefreshToken _cleanUpToken;

        public TokenController(Refresh_UC refreshUC, CleanupRefreshToken cleanUpToken)
        {
            _refreshUC = refreshUC;
            _cleanUpToken = cleanUpToken;
        }

        [HttpPost("refresh")]
        [AllowAnonymous]
        public async Task<IActionResult> Refresh(CancellationToken ct)
        {
            if (!Request.Cookies.TryGetValue("refresh_token", out var rt) || string.IsNullOrWhiteSpace(rt))
                return Unauthorized();

            var r = await _refreshUC.HandleAsync(rt, ct);

            if (r == null) return Unauthorized();

            SetRefreshCookie(r.RefreshTokenRaw, r.RefreshExpiresAt);

            return Ok(new   
            {
                accessToken = r.AccessToken,
                role = r.roleName,
                user = r.identity,
            });
        }


        [Authorize(Policy = "AdminOnly")]
        [HttpPost("cleanup")]
        public async Task<IActionResult> Cleanup([FromQuery] int keepDays = 30, CancellationToken ct = default)
        {
            var rs = await _cleanUpToken.HandleAsync(keepDays, ct);
            return Ok(rs);
        }

        private void SetRefreshCookie(string refreshRaw, DateTime expiresAtUtc)
        {
            Response.Cookies.Append("refresh_token", refreshRaw, new CookieOptions
            {
                HttpOnly = true,
                Secure = false,
                SameSite = SameSiteMode.Lax,
                Expires = new DateTimeOffset(expiresAtUtc),
                Path = "/" //Sau này lên Production đổi lại /api/auth
            });
        }
    }
}
