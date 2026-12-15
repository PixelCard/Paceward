using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Voucher_DTO;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Application.Usecase.Voucher_UC
{
    public sealed class GetVoucherCampaigns_UC
    {
        private readonly IRepository<VoucherCampaign, int> _campaignRepo;

        public GetVoucherCampaigns_UC(IRepository<VoucherCampaign, int> campaignRepo)
        {
            _campaignRepo = campaignRepo;
        }

        public async Task<IReadOnlyList<VoucherCampaignOutputDTO>> HandleAsync(bool? isActive, CancellationToken ct = default)
        {
            var query = _campaignRepo.Query(asNoTracking: true);

            if (isActive.HasValue)
            {
                query = query.Where(x => x.IsActive == isActive.Value);
            }

            var campaigns = await query
                .OrderByDescending(x => x.StartAtUtc)
                .ToListAsync(ct);

            return campaigns.Select(x => x.ToOutput()).ToList();
        }
    }
}
