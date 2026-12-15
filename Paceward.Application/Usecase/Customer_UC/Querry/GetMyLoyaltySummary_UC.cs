using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Customer_DTO;
using UrbanStep.Application.UseCase.Customer_UC.Loyalty;
using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.UseCase.Customer_UC
{
    public sealed class GetMyLoyaltySummary_UC
    {
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly ICurrentUser _currentUser;
        private readonly CustomerLoyaltyPolicy _loyaltyPolicy;

        public GetMyLoyaltySummary_UC(
            IRepository<Customer, int> customerRepo,
            ICurrentUser currentUser,
            CustomerLoyaltyPolicy loyaltyPolicy)
        {
            _customerRepo = customerRepo;
            _currentUser = currentUser;
            _loyaltyPolicy = loyaltyPolicy;
        }

        public async Task<LoyaltySummaryOutputDTO> HandleAsync(CancellationToken ct = default)
        {
            var userId = _currentUser.UserId;

            var customer = await _customerRepo.Query(asNoTracking: true)
                .FirstOrDefaultAsync(x => x.IDAccount == userId, ct);

            if (customer is null)
                throw new KeyNotFoundException("Khong tim thay thong tin khach hang.");

            var progress = _loyaltyPolicy.GetNextRankProgress(customer.MemberPoint);

            return new LoyaltySummaryOutputDTO(
                customer.MemberPoint,
                customer.AvailablePoint,
                progress.CurrentRank.ToString(),
                progress.NextRank?.ToString(),
                progress.PointsToNextRank,
                progress.ProgressPercent
            );
        }
    }
}
