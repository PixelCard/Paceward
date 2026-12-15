using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Patterns.Observer.Abstractions;
using UrbanStep.Application.Patterns.Observer.Events;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Domain.Entity.ENotification;

namespace UrbanStep.Application.Patterns.Observer.Handlers
{
    public sealed class ProductRestockedNotificationHandler : IAppEventHandler<ProductRestockedEvent>
    {
        private readonly IRepository<ProductSubscription, long> _subscriptionRepo;
        private readonly IRepository<Notification, long> _notificationRepo;

        public ProductRestockedNotificationHandler(
            IRepository<ProductSubscription, long> subscriptionRepo,
            IRepository<Notification, long> notificationRepo)
        {
            _subscriptionRepo = subscriptionRepo;
            _notificationRepo = notificationRepo;
        }

        public async Task HandleAsync(ProductRestockedEvent appEvent, CancellationToken ct = default)
        {
            var accountIds = await _subscriptionRepo.Query(asNoTracking: true)
                .Where(x => x.ProductId == appEvent.ProductId)
                .Select(x => x.AccountId)
                .Distinct()
                .ToListAsync(ct);

            if (accountIds.Count == 0)
                return;

            var notifications = accountIds.Select(accountId => new Notification
            {
                AccountId = accountId,
                SubjectType = NotificationSubjectType.Product,
                SubjectId = appEvent.ProductId,
                Title = "Product restocked",
                Description = $"Product #{appEvent.ProductId} (variant #{appEvent.VariantId}) was restocked from {appEvent.OldQty} to {appEvent.NewQty}.",
                CreatedAt = appEvent.ChangedAt,
                IsRead = false
            });

            await _notificationRepo.AddRangeAsync(notifications, ct);
        }
    }
}

