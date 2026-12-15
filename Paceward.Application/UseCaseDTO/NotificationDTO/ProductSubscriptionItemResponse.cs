namespace UrbanStep.Application.UseCaseDTO.NotificationDTO
{
    public sealed class ProductSubscriptionItemResponse
    {
        public long ProductSubscriptionId { get; set; }
        public long ProductId { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
