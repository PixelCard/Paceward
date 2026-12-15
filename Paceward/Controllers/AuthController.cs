using Google.Apis.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Auth;
using UrbanStep.Application.Usecase.Account_UC.Auth;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Facebook_Login;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Google_Login;

namespace UrbanStep.Controllers
{
    [Route("api/auth")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly GoogleLogin_UC _googleLoginUC;
        private readonly FacebookLogin_UC _facebookLoginUC;
        private readonly LocalLogin_UC _localLoginUC;
        private readonly RegisterLocalAccount_UC _registerLocalAccountUC;
        private readonly ChangePassword_UC _changePasswordUC;
        private readonly SetPassword_UC _setPasswordUC;
        private readonly RequestForgotPassword_UC _requestForgotPasswordUC;
        private readonly ResetPassword_UC _resetPasswordUC;
        private readonly Logout_UC _logoutUC;

        public AuthController(
            GoogleLogin_UC googleLoginUC,
            FacebookLogin_UC facebookLoginUC,
            LocalLogin_UC localLoginUC,
            RegisterLocalAccount_UC registerLocalAccountUC,
            ChangePassword_UC changePasswordUC,
            SetPassword_UC setPasswordUC,
            RequestForgotPassword_UC requestForgotPasswordUC,
            ResetPassword_UC resetPasswordUC,
            Logout_UC logoutUC)
        {
            _googleLoginUC = googleLoginUC;
            _facebookLoginUC = facebookLoginUC;
            _localLoginUC = localLoginUC;
            _registerLocalAccountUC = registerLocalAccountUC;
            _changePasswordUC = changePasswordUC;
            _setPasswordUC = setPasswordUC;
            _requestForgotPasswordUC = requestForgotPasswordUC;
            _resetPasswordUC = resetPasswordUC;
            _logoutUC = logoutUC;
        }

        [HttpPost("login-local")]
        [AllowAnonymous]
        public async Task<IActionResult> LocalLogin([FromBody] LocalLoginRequestDTO request, CancellationToken ct)
        {
            var result = await _localLoginUC.HandleAsync(request, ct);
            SetRefreshCookie(result.RefreshTokenRaw, result.RefreshExpiresAt);

            return Ok(new
            {
                accessToken = result.AccessToken,
                accountId = result.AccountId,
                email = result.Email,
                role = result.RoleName,
                avatar = result.Avatar
            });
        }

        [HttpPost("register-local")]
        [AllowAnonymous]
        public async Task<IActionResult> RegisterLocal([FromBody] RegisterLocalAccountRequestDTO request, CancellationToken ct)
        {
            await _registerLocalAccountUC.HandleAsync(request, ct);
            return Ok(new { message = "Tao tai khoan thanh cong. Ban co the dang nhap bang email va mat khau." });
        }

        [HttpPost("google-login")]
        [AllowAnonymous]
        public async Task<IActionResult> GoogleLogin([FromBody] GoogleLoginRequest request, CancellationToken ct)
        {
            const string hardCodedClientId = "491918035731-072h34d4osct6ge274f0l6sh95pjb56s.apps.googleusercontent.com";
            var settings = new GoogleJsonWebSignature.ValidationSettings
            {
                Audience = new List<string> { hardCodedClientId }
            };

            var payload = await GoogleJsonWebSignature.ValidateAsync(request.IdToken, settings);

            var input = new GoogleLoginInputDTO(
                payload.Email,
                payload.Name,
                payload.Subject,
                payload.Picture
            );

            var result = await _googleLoginUC.HandleAsync(input, ct);
            SetRefreshCookie(result.RefreshTokenRaw, result.RefreshExpiresAt);

            return Ok(new
            {
                accessToken = result.AccessToken,
                accountId = result.AccountId,
                email = result.Email,
                role = result.RoleName,
                avatar = result.Avatar
            });
        }

        [HttpPost("login-facebook")]
        [AllowAnonymous]
        public async Task<IActionResult> LoginFacebook([FromBody] FacebookLoginInputDTO input, CancellationToken ct)
        {
            var result = await _facebookLoginUC.HandleAsync(input, ct);
            SetRefreshCookie(result.RefreshTokenRaw, result.RefreshExpiresAt);

            return Ok(new
            {
                accessToken = result.AccessToken,
                accountId = result.AccountId,
                email = result.Email,
                role = result.RoleName,
                avatar = result.Avatar
            });
        }

        [HttpPost("logout")]
        public async Task<IActionResult> Logout(CancellationToken ct)
        {
            var refreshToken = Request.Cookies["refresh_token"];
            if (!string.IsNullOrEmpty(refreshToken))
            {
                await _logoutUC.HandleAsync(refreshToken, ct);
            }

            Response.Cookies.Delete("refresh_token", new CookieOptions
            {
                HttpOnly = true,
                Secure = false,
                SameSite = SameSiteMode.Lax,
                Path = "/"
            });

            return Ok(new { message = "Logged out successfully" });
        }

        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequestDTO request, CancellationToken ct)
        {
            await _changePasswordUC.HandleAsync(request, ct);
            return Ok(new { message = "Doi mat khau thanh cong." });
        }

        [Authorize]
        [HttpPost("set-password")]
        public async Task<IActionResult> SetPassword([FromBody] SetPasswordRequestDTO request, CancellationToken ct)
        {
            await _setPasswordUC.HandleAsync(request, ct);
            return Ok(new { message = "Thiet lap mat khau thanh cong." });
        }

        [AllowAnonymous]
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDTO request, CancellationToken ct)
        {
            await _requestForgotPasswordUC.HandleAsync(request, ct);
            return Ok(new { message = "Neu email ton tai, he thong da gui huong dan dat lai mat khau." });
        }

        [AllowAnonymous]
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDTO request, CancellationToken ct)
        {
            await _resetPasswordUC.HandleAsync(request, ct);
            return Ok(new { message = "Dat lai mat khau thanh cong." });
        }

        private void SetRefreshCookie(string refreshRaw, DateTime expiresAtUtc)
        {
            Response.Cookies.Append("refresh_token", refreshRaw, new CookieOptions
            {
                HttpOnly = true,
                Secure = false,
                SameSite = SameSiteMode.Lax,
                Expires = new DateTimeOffset(expiresAtUtc),
                Path = "/"
            });
        }
    }
}
