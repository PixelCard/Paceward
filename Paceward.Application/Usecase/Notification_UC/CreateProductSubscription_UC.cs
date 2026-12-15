using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.NotificationDTO;
using UrbanStep.Domain.Entity.ENotification;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.Usecase.Notification_UC
{
    public sealed class CreateProductSubscription_UC
    {
        private readonly IRepository<ProductSubscription, long> _subscriptionRepo;
        private readonly IRepository<Product, long> _productRepo;
        private readonly IUnitOfWorkApplication _uow;

        public CreateProductSubscription_UC(
            IRepository<ProductSubscription, long> subscriptionRepo,
            IRepository<Product, long> productRepo,
            IUnitOfWorkApplication uow)
        {
            _subscriptionRepo = subscriptionRepo;
            _productRepo = productRepo;
            _uow = uow;
        }

        public async Task<ProductSubscriptionItemResponse> HandleAsync(
            int accountId,
            CreateProductSubscriptionRequest input,
            CancellationToken ct = default)
        {
            if (input.ProductId <= 0)
                throw new ArgumentException("ProductId is invalid.");

            var productExists = await _productRepo.AnyAsync(x => x.ProductID == input.ProductId && !x.IsDeleted, ct);
            if (!productExists)
                throw new KeyNotFoundException($"Product '{input.ProductId}' not found.");

            var alreadySubscribed = await _subscriptionRepo.AnyAsync(
                x => x.AccountId == accountId && x.ProductId == input.ProductId,
                ct);

            if (alreadySubscribed)
                throw new InvalidOperationException("Product already subscribed.");

            var entity = new ProductSubscription
            {
                AccountId = accountId,
                ProductId = input.ProductId,
                CreatedAt = DateTime.UtcNow
            };

            await _subscriptionRepo.AddAsync(entity, ct);
            await _uow.SaveChangesAsync(ct);

            return new ProductSubscriptionItemResponse
            {
                ProductSubscriptionId = entity.ProductSubscriptionId,
                ProductId = entity.ProductId,
                CreatedAt = entity.CreatedAt
            };
        }
    }
}
