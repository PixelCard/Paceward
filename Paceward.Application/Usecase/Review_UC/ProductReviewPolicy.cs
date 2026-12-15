namespace UrbanStep.Application.Usecase.Review_UC
{
    public sealed class ProductReviewPolicy
    {
        private const int FixedRewardPoint = 20;

        public int GetRewardPoint() => FixedRewardPoint;

        public void ValidateRating(int rating)
        {
            if (rating < 1 || rating > 5)
            {
                throw new ArgumentException("So sao danh gia phai tu 1 den 5.");
            }
        }
    }
}
