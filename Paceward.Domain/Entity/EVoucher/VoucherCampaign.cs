using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Domain.Entity.EVoucher
{
    public enum VoucherDiscountType
    {
        FixedAmount = 1,
        Percentage = 2
    }

    public enum CustomerVoucherStatus
    {
        Unused = 1,
        Used = 2,
        Expired = 3
    }

    public enum PointTransactionType
    {
        EarnFromOrder = 1,
        RedeemVoucher = 2,
        RewardFromReview = 3
    }

    public class VoucherCampaign
    {
        public int VoucherCampaignId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string CodePrefix { get; set; } = string.Empty;
        public VoucherDiscountType DiscountType { get; set; }
        public decimal DiscountValue { get; set; }
        public decimal MinimumOrderAmount { get; set; }
        public int PointCost { get; set; }
        public int TotalQuantity { get; set; }
        public int RedeemedQuantity { get; set; }
        public DateTime StartAtUtc { get; set; }
        public DateTime EndAtUtc { get; set; }
        public CustomerRank? MinimumRank { get; set; }
        public bool IsActive { get; set; } = true;

        public ICollection<CustomerVoucher> CustomerVouchers { get; set; } = new List<CustomerVoucher>();
    }

    public class CustomerVoucher
    {
        public int CustomerVoucherId { get; set; }
        public int VoucherCampaignId { get; set; }
        public VoucherCampaign VoucherCampaign { get; set; } = default!;

        public int CustomerId { get; set; }
        public Customer Customer { get; set; } = default!;

        public string Code { get; set; } = string.Empty;
        public CustomerVoucherStatus Status { get; set; } = CustomerVoucherStatus.Unused;
        public DateTime RedeemedAtUtc { get; set; }
        public DateTime ExpiredAtUtc { get; set; }
        public DateTime? UsedAtUtc { get; set; }

        public ICollection<PointTransaction> PointTransactions { get; set; } = new List<PointTransaction>();
    }

    public class PointTransaction
    {
        public long PointTransactionId { get; set; }
        public int CustomerId { get; set; }
        public Customer Customer { get; set; } = default!;

        public PointTransactionType Type { get; set; }
        public int DeltaPoint { get; set; }
        public int BalanceAfter { get; set; }
        public string Note { get; set; } = string.Empty;
        public DateTime CreatedAtUtc { get; set; }

        public int? OrderId { get; set; }
        public Order? Order { get; set; }

        public int? CustomerVoucherId { get; set; }
        public CustomerVoucher? CustomerVoucher { get; set; }
    }
}
