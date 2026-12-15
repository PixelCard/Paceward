using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Application.UseCaseDTO.Voucher_DTO
{
    public sealed record VoucherCampaignOutputDTO(
        int VoucherCampaignId,
        string Name,
        string CodePrefix,
        VoucherDiscountType DiscountType,
        decimal DiscountValue,
        decimal MinimumOrderAmount,
        int PointCost,
        int TotalQuantity,
        int RedeemedQuantity,
        DateTime StartAtUtc,
        DateTime EndAtUtc,
        CustomerRank? MinimumRank,
        bool IsActive
    );
}
