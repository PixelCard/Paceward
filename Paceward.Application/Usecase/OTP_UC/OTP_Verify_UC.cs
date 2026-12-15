using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Email;
using UrbanStep.Application.UseCaseDTO.EmailDTO;
using UrbanStep.Domain.Entity.EOTP;

namespace UrbanStep.Application.Usecase.OTP_UC
{
    public class OTP_Verify_UC : IOTP_Verify_UC
    {
        private readonly IEmailSender _emailSender;
        private readonly IOtpService _otpService;
        private readonly OtpSettings _opt;
        private readonly IRepository<OtpToken, long> _otpRepo;

        public OTP_Verify_UC(
            IEmailSender emailSender, 
            IOtpService otpService,
            IOptions<OtpSettings> opt, 
            IRepository<OtpToken, long> otpRepo)
        {
            _emailSender = emailSender;
            _otpService = otpService;
            _opt = opt.Value;
            _otpRepo = otpRepo;
        }

        public async Task RequestOtpAsync(string email, CancellationToken ct = default)
        {
            email = (email ?? "").Trim().ToLowerInvariant();
            if (string.IsNullOrWhiteSpace(email))
                throw new Exception("Email không hợp lệ.");

            // cooldown (bạn có thể query newest record tùy repo bạn)
            var latest = await _otpRepo
                .Query()
                .FirstOrDefaultAsync(x =>
                x.Email == email &&
                x.Purpose == OtpPurpose.ForgotPassword &&
                x.UsedAtUtc == null, ct);

            if (latest != null && (DateTime.UtcNow - latest.CreatedAtUtc).TotalSeconds < _opt.CooldownSeconds)
                throw new Exception("Bạn thao tác quá nhanh, vui lòng thử lại sau.");

            var otp = _otpService.GenerateNumericCode(6);

            var hash = _otpService.Hash(email, otp, _opt.SecretKey);

            var token = new OtpToken
            {
                Email = email,
                Purpose = OtpPurpose.ForgotPassword,
                CodeHash = hash,
                ExpiredAtUtc = DateTime.UtcNow.AddMinutes(_opt.ExpireMinutes),
                CreatedAtUtc = DateTime.UtcNow
            };

            await _otpRepo.AddAsync(token, ct);

            await _emailSender.SendAsync(new EmailMessage(
                To: email,
                Subject: "OTP đặt lại mật khẩu",
                Body: $"Mã OTP của bạn là: <b>{otp}</b>. Hết hạn sau {_opt.ExpireMinutes} phút.",
                IsHtml: true
            ), ct);

            await _otpRepo.SaveChangesAsync();
        }

        public async Task VerifyOtpAsync(string email, string otp, CancellationToken ct = default)
        {
            //Trim 
            email = (email ?? "").Trim().ToLowerInvariant();

            otp = (otp ?? "").Trim();

            var token = await _otpRepo.Query().FirstOrDefaultAsync(x =>
                x.Email == email &&
                x.Purpose == OtpPurpose.ForgotPassword &&
                x.UsedAtUtc == null, ct);

            //Validation
            if (token == null) throw new Exception("OTP không hợp lệ.");

            if (DateTime.UtcNow > token.ExpiredAtUtc) throw new Exception("OTP đã hết hạn.");

            if (token.FailedCount >= _opt.MaxFailed) throw new Exception("Nhập sai quá nhiều lần.");

            var hash = _otpService.Hash(email, otp, _opt.SecretKey);

            if (!string.Equals(hash, token.CodeHash, StringComparison.OrdinalIgnoreCase))
            {
                token.FailedCount++ ;

                 _otpRepo.Update(token);

                throw new Exception("OTP không đúng.");
            }

            token.UsedAtUtc = DateTime.UtcNow;

             _otpRepo.Update(token);

            await _otpRepo.SaveChangesAsync();
        }
    }
}
