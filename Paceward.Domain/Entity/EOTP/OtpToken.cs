using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Domain.Entity.EOTP
{
    public enum OtpPurpose
    {
        ForgotPassword = 1
    }
    public class OtpToken
    {
        public long Id { get; set; }
        public string Email { get; set; } = "";
        public OtpPurpose Purpose { get; set; }

        public string CodeHash { get; set; } = ""; // không lưu OTP plain text
        public DateTime ExpiredAtUtc { get; set; }

        public int FailedCount { get; set; }
        public DateTime? UsedAtUtc { get; set; }
        
        public string? ResetTokenHash { get; set; }
        public DateTime? ResetTokenExpiredAtUtc { get; set; }

        public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    }
}
