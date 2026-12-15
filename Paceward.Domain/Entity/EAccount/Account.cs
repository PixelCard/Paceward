using UrbanStep.Domain.Entity.ECart;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.Token;

namespace UrbanStep.Domain.Entity.EAccount
{
    public enum LoginMethodName
    {
        Google = 1,
        Facebook = 2,
    }

    public class Account
    {
        public int IDAccount { get; set; }
        public string? Email { get; set; }
        public string? PasswordHash { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public int? IDRole { get; set; }

        public bool IsLocked { get; set; } = false;
        public DateTime? LockedUntilUtc { get; set; }
        public string? LockReason { get; set; }
        public DateTime? LockUpdatedAtUtc { get; set; } = DateTime.UtcNow;
        public int? LockUpdatedBy { get; set; }

        public Role? Role { get; set; }
        public Customer? Customer { get; set; }
        public virtual ICollection<AccountBlock> AccountBlocks { get; set; } = new List<AccountBlock>();
        public virtual ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
        public virtual ICollection<AccountLogin> AccountLogins { get; set; } = new List<AccountLogin>();
        public ICollection<Cart> Carts { get; set; } = new List<Cart>();
    }
}
