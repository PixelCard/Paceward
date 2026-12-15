using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Application.UseCaseDTO.Voucher_DTO
{
    public sealed record CustomerVoucherOutputDTO(
        int CustomerVoucherId,
        int VoucherCampaignId,
        string CampaignName,
        string Code,
        CustomerVoucherStatus Status,
        VoucherDiscountType DiscountType,
        decimal DiscountValue,
        decimal MinimumOrderAmount,
        DateTime RedeemedAtUtc,
        DateTime ExpiredAtUtc,
        DateTime? UsedAtUtc,
        CustomerRank? MinimumRank
    );
}
