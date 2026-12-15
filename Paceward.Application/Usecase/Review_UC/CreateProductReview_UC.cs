using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Review_DTO;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EReview;
using UrbanStep.Domain.Entity.EVoucher;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Usecase.Review_UC
{
    public sealed class CreateProductReview_UC
    {
        private readonly IRepository<ProductReview, long> _reviewRepo;
        private readonly IRepository<Order, int> _orderRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly IRepository<PointTransaction, long> _pointTransactionRepo;
        private readonly ICurrentUser _currentUser;
        private readonly IUnitOfWorkApplication _uow;
        private readonly ProductReviewPolicy _policy;

        public CreateProductReview_UC(
            IRepository<ProductReview, long> reviewRepo,
            IRepository<Order, int> orderRepo,
            IRepository<Customer, int> customerRepo,
            IRepository<PointTransaction, long> pointTransactionRepo,
            ICurrentUser currentUser,
            IUnitOfWorkApplication uow,
            ProductReviewPolicy policy)
        {
            _reviewRepo = reviewRepo;
            _orderRepo = orderRepo;
            _customerRepo = customerRepo;
            _pointTransactionRepo = pointTransactionRepo;
            _currentUser = currentUser;
            _uow = uow;
            _policy = policy;
        }

        public async Task<ProductReviewOutputDTO> HandleAsync(CreateProductReviewRequestDTO request, CancellationToken ct = default)
        {
            _policy.ValidateRating(request.Rating);

            await _uow.BeginTransactionAsync(ct);
            try
            {
                var customer = await _customerRepo.Query(asNoTracking: false)
                    .FirstOrDefaultAsync(x => x.IDAccount == _currentUser.UserId, ct)
                    ?? throw new KeyNotFoundException("Khong tim thay thong tin khach hang.");

                var order = await _orderRepo.Query(asNoTracking: true)
                    .Include(x => x.Details)
                    .FirstOrDefaultAsync(x => x.OrderID == request.OrderId, ct)
                    ?? throw new KeyNotFoundException($"Khong tim thay don hang '{request.OrderId}'.");

                if (order.IDCustomer != customer.CustomerID)
                    throw new InvalidOperationException("Ban khong co quyen danh gia don hang nay.");

                if (order.OrderStatus != OrderStatus.DaGiaoThanhCong)
                    throw new InvalidOperationException("Chi duoc danh gia san pham cua don da giao thanh cong.");

                var item = order.Details.FirstOrDefault(x =>
                    x.ProductID == request.ProductId &&
                    x.ProductVariantID == request.ProductVariantId);

                if (item is null)
                    throw new InvalidOperationException("San pham nay khong ton tai trong don hang.");

                var duplicated = await _reviewRepo.AnyAsync(x =>
                    x.OrderId == request.OrderId &&
                    x.ProductVariantId == request.ProductVariantId &&
                    x.CustomerId == customer.CustomerID, ct);

                if (duplicated)
                    throw new InvalidOperationException("San pham nay trong don hang da duoc danh gia.");

                var rewardPoint = _policy.GetRewardPoint();
                var nowUtc = DateTime.UtcNow;

                var review = new ProductReview
                {
                    OrderId = request.OrderId,
                    ProductId = request.ProductId,
                    ProductVariantId = request.ProductVariantId,
                    CustomerId = customer.CustomerID,
                    Rating = request.Rating,
                    Comment = request.Comment.Trim(),
                    RewardPoint = rewardPoint,
                    CreatedAtUtc = nowUtc
                };

                await _reviewRepo.AddAsync(review, ct);

                customer.AvailablePoint = rewardPoint >= int.MaxValue - customer.AvailablePoint
                    ? int.MaxValue
                    : customer.AvailablePoint + rewardPoint;
                _customerRepo.Update(customer);

                await _uow.SaveChangesAsync(ct);

                await _pointTransactionRepo.AddAsync(new PointTransaction
                {
                    CustomerId = customer.CustomerID,
                    Type = PointTransactionType.RewardFromReview,
                    DeltaPoint = rewardPoint,
                    BalanceAfter = customer.AvailablePoint,
                    Note = $"Reward from product review order #{order.OrderID}",
                    CreatedAtUtc = nowUtc,
                    OrderId = order.OrderID
                }, ct);

                await _uow.SaveChangesAsync(ct);
                await _uow.CommitAsync(ct);

                return new ProductReviewOutputDTO
                {
                    ProductReviewId = review.ProductReviewId,
                    ProductId = review.ProductId,
                    ProductVariantId = review.ProductVariantId,
                    CustomerId = customer.CustomerID,
                    CustomerName = customer.Name,
                    Rating = review.Rating,
                    Comment = review.Comment,
                    RewardPoint = review.RewardPoint,
                    CreatedAtUtc = review.CreatedAtUtc
                };
            }
            catch
            {
                await _uow.RollbackAsync(ct);
                throw;
            }
        }
    }
}
