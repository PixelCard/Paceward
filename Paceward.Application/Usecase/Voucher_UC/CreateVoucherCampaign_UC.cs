using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Voucher_DTO;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Application.Usecase.Voucher_UC
{
    public sealed class CreateVoucherCampaign_UC
    {
        private readonly IRepository<VoucherCampaign, int> _campaignRepo;
        private readonly IUnitOfWorkApplication _uow;

        public CreateVoucherCampaign_UC(
            IRepository<VoucherCampaign, int> campaignRepo,
            IUnitOfWorkApplication uow)
        {
            _campaignRepo = campaignRepo;
            _uow = uow;
        }

        public async Task<VoucherCampaignOutputDTO> HandleAsync(VoucherCampaignUpsertInputDTO input, CancellationToken ct = default)
        {
            ValidateInput(input);

            var entity = new VoucherCampaign
            {
                Name = input.Name.Trim(),
                CodePrefix = input.CodePrefix.Trim().ToUpperInvariant(),
                DiscountType = input.DiscountType,
                DiscountValue = input.DiscountValue,
                MinimumOrderAmount = Math.Max(0m, input.MinimumOrderAmount),
                PointCost = input.PointCost,
                TotalQuantity = input.TotalQuantity,
                StartAtUtc = input.StartAtUtc,
                EndAtUtc = input.EndAtUtc,
                MinimumRank = input.MinimumRank,
                IsActive = input.IsActive
            };

            await _campaignRepo.AddAsync(entity, ct);
            await _uow.SaveChangesAsync(ct);

            return entity.ToOutput();
        }

        internal static void ValidateInput(VoucherCampaignUpsertInputDTO input)
        {
            if (string.IsNullOrWhiteSpace(input.Name))
                throw new ArgumentException("Ten voucher khong duoc de trong.");
            if (string.IsNullOrWhiteSpace(input.CodePrefix))
                throw new ArgumentException("CodePrefix khong duoc de trong.");
            if (input.PointCost <= 0)
                throw new ArgumentException("So diem doi voucher phai lon hon 0.");
            if (input.TotalQuantity <= 0)
                throw new ArgumentException("So luong voucher phai lon hon 0.");
            if (input.EndAtUtc <= input.StartAtUtc)
                throw new ArgumentException("Thoi gian ket thuc phai lon hon thoi gian bat dau.");
            if (input.DiscountValue <= 0)
                throw new ArgumentException("Gia tri giam gia phai lon hon 0.");
            if (input.DiscountType == VoucherDiscountType.Percentage && input.DiscountValue > 100m)
                throw new ArgumentException("Voucher phan tram khong duoc lon hon 100%.");
        }
    }
}
