namespace UrbanStep.Application.UseCaseDTO.Review_DTO
{
    public sealed class CreateProductReviewRequestDTO
    {
        public int OrderId { get; set; }
        public long ProductId { get; set; }
        public int ProductVariantId { get; set; }
        public int Rating { get; set; }
        public string Comment { get; set; } = string.Empty;
    }
}
