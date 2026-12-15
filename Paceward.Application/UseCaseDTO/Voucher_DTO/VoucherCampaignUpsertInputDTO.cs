using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Application.UseCaseDTO.Voucher_DTO
{
    public sealed class VoucherCampaignUpsertInputDTO
    {
        public string Name { get; set; } = string.Empty;
        public string CodePrefix { get; set; } = string.Empty;
        public VoucherDiscountType DiscountType { get; set; }
        public decimal DiscountValue { get; set; }
        public decimal MinimumOrderAmount { get; set; }
        public int PointCost { get; set; }
        public int TotalQuantity { get; set; }
        public DateTime StartAtUtc { get; set; }
        public DateTime EndAtUtc { get; set; }
        public CustomerRank? MinimumRank { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
