namespace UrbanStep.Domain.Entity.EReview
{
    public sealed class ProductReview
    {
        public long ProductReviewId { get; set; }
        public int OrderId { get; set; }
        public long ProductId { get; set; }
        public int ProductVariantId { get; set; }
        public int CustomerId { get; set; }
        public int Rating { get; set; }
        public string Comment { get; set; } = string.Empty;
        public int RewardPoint { get; set; }
        public DateTime CreatedAtUtc { get; set; }
    }
}
