using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Application.Usecase.Voucher_UC
{
    public sealed class VoucherPolicy
    {
        public void EnsureCustomerCanRedeem(Customer customer, VoucherCampaign campaign, DateTime nowUtc)
        {
            EnsureCampaignRedeemable(campaign, nowUtc);

            if (campaign.MinimumRank.HasValue && customer.Rank < campaign.MinimumRank.Value)
            {
                throw new InvalidOperationException("Hang thanh vien hien tai khong du dieu kien doi voucher nay.");
            }

            if (customer.AvailablePoint < campaign.PointCost)
            {
                throw new InvalidOperationException("Ban khong du diem kha dung de doi voucher nay.");
            }
        }

        public void EnsureVoucherCanApply(
            CustomerVoucher voucher,
            VoucherCampaign campaign,
            int customerId,
            decimal subtotal,
            DateTime nowUtc)
        {
            EnsureCampaignActive(campaign, nowUtc);

            if (voucher.CustomerId != customerId)
            {
                throw new InvalidOperationException("Voucher khong thuoc ve tai khoan hien tai.");
            }

            if (voucher.Status != CustomerVoucherStatus.Unused)
            {
                throw new InvalidOperationException("Voucher nay khong con san sang de su dung.");
            }

            if (voucher.ExpiredAtUtc <= nowUtc)
            {
                throw new InvalidOperationException("Voucher da het han.");
            }

            if (subtotal < campaign.MinimumOrderAmount)
            {
                throw new InvalidOperationException("Don hang chua dat gia tri toi thieu de ap voucher.");
            }
        }

        public decimal CalculateDiscount(VoucherCampaign campaign, decimal subtotal)
        {
            if (subtotal <= 0)
            {
                return 0m;
            }

            var rawDiscount = campaign.DiscountType switch
            {
                VoucherDiscountType.FixedAmount => campaign.DiscountValue,
                VoucherDiscountType.Percentage => subtotal * (campaign.DiscountValue / 100m),
                _ => 0m
            };

            return Math.Max(0m, Math.Min(subtotal, rawDiscount));
        }

        public string GenerateVoucherCode(VoucherCampaign campaign)
        {
            var prefix = string.IsNullOrWhiteSpace(campaign.CodePrefix)
                ? "VOUCHER"
                : campaign.CodePrefix.Trim().ToUpperInvariant();

            return $"{prefix}-{Guid.NewGuid():N}"[..Math.Min(32, prefix.Length + 1 + 32)];
        }

        public void EnsureCampaignRedeemable(VoucherCampaign campaign, DateTime nowUtc)
        {
            EnsureCampaignActive(campaign, nowUtc);

            if (campaign.TotalQuantity > 0 && campaign.RedeemedQuantity >= campaign.TotalQuantity)
            {
                throw new InvalidOperationException("Voucher nay da het luot doi.");
            }
        }

        public void EnsureCampaignActive(VoucherCampaign campaign, DateTime nowUtc)
        {
            if (!campaign.IsActive)
            {
                throw new InvalidOperationException("Voucher nay dang tam ngung.");
            }

            if (campaign.StartAtUtc > nowUtc || campaign.EndAtUtc < nowUtc)
            {
                throw new InvalidOperationException("Voucher nay khong nam trong thoi gian ap dung.");
            }
        }
    }
}
