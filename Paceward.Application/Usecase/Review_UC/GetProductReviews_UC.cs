using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Review_DTO;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EReview;

namespace UrbanStep.Application.Usecase.Review_UC
{
    public sealed class GetProductReviews_UC
    {
        private readonly IRepository<ProductReview, long> _reviewRepo;
        private readonly IRepository<Customer, int> _customerRepo;

        public GetProductReviews_UC(
            IRepository<ProductReview, long> reviewRepo,
            IRepository<Customer, int> customerRepo)
        {
            _reviewRepo = reviewRepo;
            _customerRepo = customerRepo;
        }

        public async Task<IReadOnlyList<ProductReviewOutputDTO>> HandleAsync(long productId, CancellationToken ct = default)
        {
            var reviews = await _reviewRepo.Query(asNoTracking: true)
                .Where(x => x.ProductId == productId)
                .OrderByDescending(x => x.CreatedAtUtc)
                .ToListAsync(ct);

            var customerIds = reviews.Select(x => x.CustomerId).Distinct().ToList();
            var customerMap = await _customerRepo.Query(asNoTracking: true)
                .Where(x => customerIds.Contains(x.CustomerID))
                .ToDictionaryAsync(x => x.CustomerID, x => x.Name, ct);

            return reviews.Select(x => new ProductReviewOutputDTO
            {
                ProductReviewId = x.ProductReviewId,
                ProductId = x.ProductId,
                ProductVariantId = x.ProductVariantId,
                CustomerId = x.CustomerId,
                CustomerName = customerMap.TryGetValue(x.CustomerId, out var name) ? name : "Khach hang",
                Rating = x.Rating,
                Comment = x.Comment,
                RewardPoint = x.RewardPoint,
                CreatedAtUtc = x.CreatedAtUtc
            }).ToList();
        }
    }
}
