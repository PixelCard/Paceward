using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Voucher_DTO;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Application.Usecase.Voucher_UC
{
    public sealed class GetRedeemableVoucherCampaigns_UC
    {
        private readonly IRepository<VoucherCampaign, int> _campaignRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly ICurrentUser _currentUser;

        public GetRedeemableVoucherCampaigns_UC(
            IRepository<VoucherCampaign, int> campaignRepo,
            IRepository<Customer, int> customerRepo,
            ICurrentUser currentUser)
        {
            _campaignRepo = campaignRepo;
            _customerRepo = customerRepo;
            _currentUser = currentUser;
        }

        public async Task<IReadOnlyList<VoucherCampaignOutputDTO>> HandleAsync(CancellationToken ct = default)
        {
            var customer = await _customerRepo.Query(asNoTracking: true)
                .FirstOrDefaultAsync(x => x.IDAccount == _currentUser.UserId, ct)
                ?? throw new KeyNotFoundException("Khong tim thay thong tin khach hang.");

            var nowUtc = DateTime.UtcNow;

            return await _campaignRepo.Query(asNoTracking: true)
                .Where(x => x.IsActive
                    && x.StartAtUtc <= nowUtc
                    && x.EndAtUtc >= nowUtc
                    && (x.TotalQuantity <= 0 || x.RedeemedQuantity < x.TotalQuantity)
                    && (!x.MinimumRank.HasValue || customer.Rank >= x.MinimumRank.Value))
                .OrderBy(x => x.PointCost)
                .Select(x => x.ToOutput())
                .ToListAsync(ct);
        }
    }
}
