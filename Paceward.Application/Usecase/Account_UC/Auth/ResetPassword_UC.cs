using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Email;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Auth;
using UrbanStep.Application.UseCaseDTO.EmailDTO;
using UrbanStep.Application.Usecase.Account_UC.Helpers;
using UrbanStep.Domain.Entity.EAccount;
using UrbanStep.Domain.Entity.EOTP;

namespace UrbanStep.Application.Usecase.Account_UC.Auth
{
    public sealed class ResetPassword_UC
    {
        private readonly IRepository<Account, int> _accountRepo;
        private readonly IRepository<OtpToken, long> _otpRepo;
        private readonly IOtpService _otpService;
        private readonly IPasswordHasher<Account> _passwordHasher;
        private readonly OtpSettings _otpSettings;

        public ResetPassword_UC(
            IRepository<Account, int> accountRepo,
            IRepository<OtpToken, long> otpRepo,
            IOtpService otpService,
            IPasswordHasher<Account> passwordHasher,
            IOptions<OtpSettings> otpSettings)
        {
            _accountRepo = accountRepo;
            _otpRepo = otpRepo;
            _otpService = otpService;
            _passwordHasher = passwordHasher;
            _otpSettings = otpSettings.Value;
        }

        public async Task HandleAsync(ResetPasswordRequestDTO input, CancellationToken ct = default)
        {
            var email = AccountAuthHelper.NormalizeEmail(input.Email);
            AccountAuthHelper.ValidatePassword(input.NewPassword, nameof(input.NewPassword));

            if (string.IsNullOrWhiteSpace(input.Otp) && string.IsNullOrWhiteSpace(input.ResetToken))
                throw new ArgumentException("Can cung cap OTP hoac reset token.");

            var account = await _accountRepo.Query(asNoTracking: false)
                .FirstOrDefaultAsync(x => x.Email == email, ct)
                ?? throw new KeyNotFoundException("Khong tim thay tai khoan.");

            var token = await _otpRepo.Query(asNoTracking: false)
                .Where(x => x.Email == email && x.Purpose == OtpPurpose.ForgotPassword && x.UsedAtUtc == null)
                .OrderByDescending(x => x.CreatedAtUtc)
                .FirstOrDefaultAsync(ct)
                ?? throw new InvalidOperationException("Khong tim thay yeu cau dat lai mat khau hop le.");

            var isOtpValid = false;
            if (!string.IsNullOrWhiteSpace(input.Otp))
            {
                if (DateTime.UtcNow > token.ExpiredAtUtc)
                    throw new InvalidOperationException("OTP da het han.");

                var otpHash = _otpService.Hash(email, input.Otp.Trim(), _otpSettings.SecretKey);
                isOtpValid = string.Equals(otpHash, token.CodeHash, StringComparison.OrdinalIgnoreCase);
            }

            var isResetTokenValid = false;
            if (!string.IsNullOrWhiteSpace(input.ResetToken))
            {
                if (!token.ResetTokenExpiredAtUtc.HasValue || DateTime.UtcNow > token.ResetTokenExpiredAtUtc.Value)
                    throw new InvalidOperationException("Reset token da het han.");

                var resetTokenHash = AccountAuthHelper.Sha256(input.ResetToken.Trim());
                isResetTokenValid = string.Equals(resetTokenHash, token.ResetTokenHash, StringComparison.OrdinalIgnoreCase);
            }

            if (!isOtpValid && !isResetTokenValid)
                throw new InvalidOperationException("OTP hoac reset token khong dung.");

            account.PasswordHash = _passwordHasher.HashPassword(account, input.NewPassword);
            token.UsedAtUtc = DateTime.UtcNow;
            token.ResetTokenHash = null;
            token.ResetTokenExpiredAtUtc = null;

            _accountRepo.Update(account);
            _otpRepo.Update(token);
            await _accountRepo.SaveChangesAsync(ct);
        }
    }
}
