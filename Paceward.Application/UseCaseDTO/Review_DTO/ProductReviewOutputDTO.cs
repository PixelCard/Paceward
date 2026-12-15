namespace UrbanStep.Application.UseCaseDTO.Review_DTO
{
    public sealed class ProductReviewOutputDTO
    {
        public long ProductReviewId { get; set; }
        public long ProductId { get; set; }
        public int ProductVariantId { get; set; }
        public int CustomerId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public int Rating { get; set; }
        public string Comment { get; set; } = string.Empty;
        public int RewardPoint { get; set; }
        public DateTime CreatedAtUtc { get; set; }
    }
}
