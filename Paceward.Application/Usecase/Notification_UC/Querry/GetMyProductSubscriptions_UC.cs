using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.NotificationDTO;
using UrbanStep.Domain.Entity.ENotification;

namespace UrbanStep.Application.Usecase.Notification_UC
{
    public sealed class GetMyProductSubscriptions_UC
    {
        private readonly IRepository<ProductSubscription, long> _subscriptionRepo;

        public GetMyProductSubscriptions_UC(IRepository<ProductSubscription, long> subscriptionRepo)
        {
            _subscriptionRepo = subscriptionRepo;
        }

        public async Task<List<ProductSubscriptionItemResponse>> HandleAsync(int accountId, CancellationToken ct = default)
        {
            return await _subscriptionRepo.Query(asNoTracking: true)
                .Where(x => x.AccountId == accountId)
                .OrderByDescending(x => x.CreatedAt)
                .Select(x => new ProductSubscriptionItemResponse
                {
                    ProductSubscriptionId = x.ProductSubscriptionId,
                    ProductId = x.ProductId,
                    CreatedAt = x.CreatedAt
                })
                .ToListAsync(ct);
        }
    }
}
