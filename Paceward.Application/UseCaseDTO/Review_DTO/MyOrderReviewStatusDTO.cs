namespace UrbanStep.Application.UseCaseDTO.Review_DTO
{
    public sealed class MyOrderReviewStatusDTO
    {
        public int OrderId { get; set; }
        public List<int> ReviewedVariantIds { get; set; } = new();
    }
}
