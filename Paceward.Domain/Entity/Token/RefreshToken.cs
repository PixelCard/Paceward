using System.ComponentModel.DataAnnotations.Schema;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Domain.Entity.Token
{
    public class RefreshToken
    {
        public Guid Id { get; set; } // Khóa chính
        public string Token { get; set; } // Chuỗi refresh token (thường là GUID hoặc Random String)
        public string JwtId { get; set; } // Id của Access Token liên quan (Jti)
        public DateTime CreationDate { get; set; }
        public DateTime ExpiryDate { get; set; } // Thời gian hết hạn (lâu dài)
        public bool Used { get; set; } // Đã dùng để renew chưa?
        public bool Invalidated { get; set; } // Đã bị vô hiệu hóa (Logout) chưa?
        public int AccountId { get; set; } // Foreign Key trỏ về bảng Account

        [ForeignKey(nameof(AccountId))]
        public Account Account { get; set; }
    }
}
