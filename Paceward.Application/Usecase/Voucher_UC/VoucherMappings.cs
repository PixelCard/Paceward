using UrbanStep.Application.UseCaseDTO.Voucher_DTO;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Application.Usecase.Voucher_UC
{
    public static class VoucherMappings
    {
        public static VoucherCampaignOutputDTO ToOutput(this VoucherCampaign entity)
            => new(
                entity.VoucherCampaignId,
                entity.Name,
                entity.CodePrefix,
                entity.DiscountType,
                entity.DiscountValue,
                entity.MinimumOrderAmount,
                entity.PointCost,
                entity.TotalQuantity,
                entity.RedeemedQuantity,
                entity.StartAtUtc,
                entity.EndAtUtc,
                entity.MinimumRank,
                entity.IsActive
            );

        public static CustomerVoucherOutputDTO ToOutput(this CustomerVoucher entity)
            => new(
                entity.CustomerVoucherId,
                entity.VoucherCampaignId,
                entity.VoucherCampaign?.Name ?? string.Empty,
                entity.Code,
                entity.Status,
                entity.VoucherCampaign?.DiscountType ?? 0,
                entity.VoucherCampaign?.DiscountValue ?? 0m,
                entity.VoucherCampaign?.MinimumOrderAmount ?? 0m,
                entity.RedeemedAtUtc,
                entity.ExpiredAtUtc,
                entity.UsedAtUtc,
                entity.VoucherCampaign?.MinimumRank
            );
    }
}
