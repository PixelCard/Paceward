using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Domain.Entity.ENotification;

namespace UrbanStep.Application.Usecase.Notification_UC
{
    public sealed class MarkNotificationAsRead_UC
    {
        private readonly IRepository<Notification, long> _notificationRepo;
        private readonly IUnitOfWorkApplication _uow;

        public MarkNotificationAsRead_UC(
            IRepository<Notification, long> notificationRepo,
            IUnitOfWorkApplication uow)
        {
            _notificationRepo = notificationRepo;
            _uow = uow;
        }

        public async Task<bool> HandleAsync(int accountId, long notificationId, CancellationToken ct = default)
        {
            if (notificationId <= 0)
                throw new ArgumentException("NotificationId is invalid.");

            var entity = await _notificationRepo.Query(asNoTracking: false)
                .FirstOrDefaultAsync(
                    x => x.NotificationId == notificationId && x.AccountId == accountId,
                    ct);

            if (entity is null)
                return false;

            if (!entity.IsRead)
            {
                entity.IsRead = true;
                _notificationRepo.Update(entity);
                await _uow.SaveChangesAsync(ct);
            }

            return true;
        }
    }
}
