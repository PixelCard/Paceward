namespace UrbanStep.Domain.Entity.EAccount
{
    public class AccountLogin
    {
        public string LoginProvider { get; set; } = string.Empty;
        public string ProviderKey { get; set; } = string.Empty;
        public int IDAccount { get; set; }
        public DateTime LinkedAt { get; set; } = DateTime.UtcNow;

        public Account Account { get; set; } = null!;
    }
}
