using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Voucher_DTO;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Application.Usecase.Voucher_UC
{
    public sealed class GetMyCustomerVouchers_UC
    {
        private readonly IRepository<CustomerVoucher, int> _customerVoucherRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly ICurrentUser _currentUser;

        public GetMyCustomerVouchers_UC(
            IRepository<CustomerVoucher, int> customerVoucherRepo,
            IRepository<Customer, int> customerRepo,
            ICurrentUser currentUser)
        {
            _customerVoucherRepo = customerVoucherRepo;
            _customerRepo = customerRepo;
            _currentUser = currentUser;
        }

        public async Task<IReadOnlyList<CustomerVoucherOutputDTO>> HandleAsync(CancellationToken ct = default)
        {
            var customer = await _customerRepo.Query(asNoTracking: true)
                .FirstOrDefaultAsync(x => x.IDAccount == _currentUser.UserId, ct)
                ?? throw new KeyNotFoundException("Khong tim thay thong tin khach hang.");

            var nowUtc = DateTime.UtcNow;

            return await _customerVoucherRepo.Query(asNoTracking: true)
                .Include(x => x.VoucherCampaign)
                .Where(x => x.CustomerId == customer.CustomerID)
                .OrderByDescending(x => x.RedeemedAtUtc)
                .Select(x => new CustomerVoucherOutputDTO(
                    x.CustomerVoucherId,
                    x.VoucherCampaignId,
                    x.VoucherCampaign.Name,
                    x.Code,
                    x.Status == CustomerVoucherStatus.Unused && x.ExpiredAtUtc < nowUtc
                        ? CustomerVoucherStatus.Expired
                        : x.Status,
                    x.VoucherCampaign.DiscountType,
                    x.VoucherCampaign.DiscountValue,
                    x.VoucherCampaign.MinimumOrderAmount,
                    x.RedeemedAtUtc,
                    x.ExpiredAtUtc,
                    x.UsedAtUtc,
                    x.VoucherCampaign.MinimumRank
                ))
                .ToListAsync(ct);
        }
    }
}
