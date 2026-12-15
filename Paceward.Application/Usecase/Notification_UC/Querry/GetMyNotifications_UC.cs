using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.Pages;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.NotificationDTO;
using UrbanStep.Domain.Entity.ENotification;

namespace UrbanStep.Application.Usecase.Notification_UC
{
    public sealed class GetMyNotifications_UC
    {
        private readonly IRepository<Notification, long> _notificationRepo;

        public GetMyNotifications_UC(IRepository<Notification, long> notificationRepo)
        {
            _notificationRepo = notificationRepo;
        }

        public async Task<PagedResult<NotificationItemResponse>> HandleAsync(
            int accountId,
            GetNotificationsQuery query,
            CancellationToken ct = default)
        {
            var page = query.Page <= 0 ? 1 : query.Page;
            var pageSize = query.PageSize <= 0 ? 20 : Math.Min(query.PageSize, 100);

            var baseQuery = _notificationRepo.Query(asNoTracking: true)
                .Where(x => x.AccountId == accountId);

            var total = await baseQuery.CountAsync(ct);

            var items = await baseQuery
                .OrderByDescending(x => x.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new NotificationItemResponse
                {
                    NotificationId = x.NotificationId,
                    SubjectType = x.SubjectType,
                    SubjectId = x.SubjectId,
                    Title = x.Title,
                    Description = x.Description,
                    CreatedAt = x.CreatedAt,
                    IsRead = x.IsRead
                })
                .ToListAsync(ct);

            return new PagedResult<NotificationItemResponse>
            {
                Page = page,
                PageSize = pageSize,
                Total = total,
                Items = items
            };
        }
    }
}
