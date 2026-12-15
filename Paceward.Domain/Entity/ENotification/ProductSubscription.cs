namespace UrbanStep.Domain.Entity.ENotification
{
    public class ProductSubscription
    {
        public long ProductSubscriptionId { get; set; }
        public int AccountId { get; set; }
        public long ProductId { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
