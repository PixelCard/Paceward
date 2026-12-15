using System.ComponentModel.DataAnnotations.Schema;

namespace UrbanStep.Domain.Entity.EAccount
{
    public class AccountBlock
    {
        public int BlockId { get; set; }
        public int IDAccount { get; set; }

        public DateTime BlockFromUtc { get; set; }

        public DateTime? BlockToUtc { get; set; }

        public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;


        // Liên kết tới bảng Accounts   
        public virtual Account Account { get; set; } = null!;


        //hàm tính toán xem trạng thái tài khoản có bị block hay không
        [NotMapped]
        public bool IsBlockActiveNowUtc
        {
            get
            {
                var now = DateTime.UtcNow;
                if (now < BlockFromUtc) return false;
                if (BlockToUtc.HasValue && now >= BlockToUtc.Value) return false;
                return true;
            }
        }

        public static AccountBlock Create(int accountId, DateTime fromUtc, DateTime? toUtc)
        {
            if (toUtc.HasValue && toUtc.Value <= fromUtc)
                throw new ArgumentException("BlockToUtc must be greater than BlockFromUtc.");

            return new AccountBlock
            {
                IDAccount = accountId,
                BlockFromUtc = fromUtc,
                BlockToUtc = toUtc,
                CreatedAtUtc = DateTime.UtcNow
            };
        }
    }
}

