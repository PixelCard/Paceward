using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Review_DTO;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EReview;

namespace UrbanStep.Application.Usecase.Review_UC
{
    public sealed class GetMyOrderReviewStatus_UC
    {
        private readonly IRepository<ProductReview, long> _reviewRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly ICurrentUser _currentUser;

        public GetMyOrderReviewStatus_UC(
            IRepository<ProductReview, long> reviewRepo,
            IRepository<Customer, int> customerRepo,
            ICurrentUser currentUser)
        {
            _reviewRepo = reviewRepo;
            _customerRepo = customerRepo;
            _currentUser = currentUser;
        }

        public async Task<MyOrderReviewStatusDTO> HandleAsync(int orderId, CancellationToken ct = default)
        {
            var customer = await _customerRepo.Query(asNoTracking: true)
                .FirstOrDefaultAsync(x => x.IDAccount == _currentUser.UserId, ct)
                ?? throw new KeyNotFoundException("Khong tim thay thong tin khach hang.");

            var reviewedVariantIds = await _reviewRepo.Query(asNoTracking: true)
                .Where(x => x.OrderId == orderId && x.CustomerId == customer.CustomerID)
                .Select(x => x.ProductVariantId)
                .Distinct()
                .ToListAsync(ct);

            return new MyOrderReviewStatusDTO
            {
                OrderId = orderId,
                ReviewedVariantIds = reviewedVariantIds
            };
        }
    }
}
