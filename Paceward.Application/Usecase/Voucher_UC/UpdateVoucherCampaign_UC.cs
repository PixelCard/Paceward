using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Voucher_DTO;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Application.Usecase.Voucher_UC
{
    public sealed class UpdateVoucherCampaign_UC
    {
        private readonly IRepository<VoucherCampaign, int> _campaignRepo;
        private readonly IUnitOfWorkApplication _uow;

        public UpdateVoucherCampaign_UC(
            IRepository<VoucherCampaign, int> campaignRepo,
            IUnitOfWorkApplication uow)
        {
            _campaignRepo = campaignRepo;
            _uow = uow;
        }

        public async Task<VoucherCampaignOutputDTO> HandleAsync(int id, VoucherCampaignUpsertInputDTO input, CancellationToken ct = default)
        {
            CreateVoucherCampaign_UC.ValidateInput(input);

            var entity = await _campaignRepo.Query(asNoTracking: false)
                .FirstOrDefaultAsync(x => x.VoucherCampaignId == id, ct)
                ?? throw new KeyNotFoundException($"Khong tim thay voucher campaign '{id}'.");

            if (input.TotalQuantity < entity.RedeemedQuantity)
                throw new ArgumentException("Tong so luong khong duoc nho hon so voucher da doi.");

            entity.Name = input.Name.Trim();
            entity.CodePrefix = input.CodePrefix.Trim().ToUpperInvariant();
            entity.DiscountType = input.DiscountType;
            entity.DiscountValue = input.DiscountValue;
            entity.MinimumOrderAmount = Math.Max(0m, input.MinimumOrderAmount);
            entity.PointCost = input.PointCost;
            entity.TotalQuantity = input.TotalQuantity;
            entity.StartAtUtc = input.StartAtUtc;
            entity.EndAtUtc = input.EndAtUtc;
            entity.MinimumRank = input.MinimumRank;
            entity.IsActive = input.IsActive;

            _campaignRepo.Update(entity);
            await _uow.SaveChangesAsync(ct);

            return entity.ToOutput();
        }
    }
}
