using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Domain.Entity.ENotification;

namespace UrbanStep.Application.Usecase.Notification_UC
{
    public sealed class UnsubscribeProduct_UC
    {
        private readonly IRepository<ProductSubscription, long> _subscriptionRepo;
        private readonly IUnitOfWorkApplication _uow;

        public UnsubscribeProduct_UC(
            IRepository<ProductSubscription, long> subscriptionRepo,
            IUnitOfWorkApplication uow)
        {
            _subscriptionRepo = subscriptionRepo;
            _uow = uow;
        }

        public async Task<bool> HandleAsync(int accountId, long productId, CancellationToken ct = default)
        {
            if (productId <= 0)
                throw new ArgumentException("ProductId is invalid.");

            var entity = await _subscriptionRepo.Query(asNoTracking: false)
                .FirstOrDefaultAsync(x => x.AccountId == accountId && x.ProductId == productId, ct);

            if (entity is null)
                return false;

            _subscriptionRepo.Remove(entity);
            await _uow.SaveChangesAsync(ct);
            return true;
        }
    }
}
