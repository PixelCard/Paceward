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
    public sealed class RequestForgotPassword_UC
    {
        private readonly IRepository<Account, int> _accountRepo;
        private readonly IRepository<OtpToken, long> _otpRepo;
        private readonly IOtpService _otpService;
        private readonly IEmailSender _emailSender;
        private readonly OtpSettings _otpSettings;

        public RequestForgotPassword_UC(
            IRepository<Account, int> accountRepo,
            IRepository<OtpToken, long> otpRepo,
            IOtpService otpService,
            IEmailSender emailSender,
            IOptions<OtpSettings> otpSettings)
        {
            _accountRepo = accountRepo;
            _otpRepo = otpRepo;
            _otpService = otpService;
            _emailSender = emailSender;
            _otpSettings = otpSettings.Value;
        }

        public async Task HandleAsync(ForgotPasswordRequestDTO input, CancellationToken ct = default)
        {
            var email = AccountAuthHelper.NormalizeEmail(input.Email);
            if (string.IsNullOrWhiteSpace(email))
                throw new ArgumentException("Email khong hop le.");

            var accountExists = await _accountRepo.Query(asNoTracking: true)
                .AnyAsync(x => x.Email == email, ct);

            if (!accountExists)
                return;

            var latest = await _otpRepo.Query(asNoTracking: false)
                .Where(x => x.Email == email && x.Purpose == OtpPurpose.ForgotPassword && x.UsedAtUtc == null)
                .OrderByDescending(x => x.CreatedAtUtc)
                .FirstOrDefaultAsync(ct);

            if (latest != null && (DateTime.UtcNow - latest.CreatedAtUtc).TotalSeconds < _otpSettings.CooldownSeconds)
                throw new InvalidOperationException("Ban thao tac qua nhanh, vui long thu lai sau.");

            var otp = _otpService.GenerateNumericCode(6);
            var resetToken = AccountAuthHelper.GenerateResetToken();

            var token = new OtpToken
            {
                Email = email,
                Purpose = OtpPurpose.ForgotPassword,
                CodeHash = _otpService.Hash(email, otp, _otpSettings.SecretKey),
                ExpiredAtUtc = DateTime.UtcNow.AddMinutes(_otpSettings.ExpireMinutes),
                ResetTokenHash = AccountAuthHelper.Sha256(resetToken),
                ResetTokenExpiredAtUtc = DateTime.UtcNow.AddMinutes(_otpSettings.ExpireMinutes),
                CreatedAtUtc = DateTime.UtcNow
            };

            await _otpRepo.AddAsync(token, ct);
            await _otpRepo.SaveChangesAsync(ct);

            await _emailSender.SendAsync(new EmailMessage(
                To: email,
                Subject: "Yeu cau dat lai mat khau",
                Body: $"OTP cua ban la: <b>{otp}</b><br/>Reset token: <b>{resetToken}</b><br/>Het han sau {_otpSettings.ExpireMinutes} phut.",
                IsHtml: true
            ), ct);
        }
    }
}
