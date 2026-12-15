using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Voucher_DTO;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Application.Usecase.Voucher_UC
{
    public sealed class RedeemVoucher_UC
    {
        private readonly IRepository<VoucherCampaign, int> _campaignRepo;
        private readonly IRepository<CustomerVoucher, int> _customerVoucherRepo;
        private readonly IRepository<PointTransaction, long> _pointTransactionRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly ICurrentUser _currentUser;
        private readonly IUnitOfWorkApplication _uow;
        private readonly VoucherPolicy _voucherPolicy;

        public RedeemVoucher_UC(
            IRepository<VoucherCampaign, int> campaignRepo,
            IRepository<CustomerVoucher, int> customerVoucherRepo,
            IRepository<PointTransaction, long> pointTransactionRepo,
            IRepository<Customer, int> customerRepo,
            ICurrentUser currentUser,
            IUnitOfWorkApplication uow,
            VoucherPolicy voucherPolicy)
        {
            _campaignRepo = campaignRepo;
            _customerVoucherRepo = customerVoucherRepo;
            _pointTransactionRepo = pointTransactionRepo;
            _customerRepo = customerRepo;
            _currentUser = currentUser;
            _uow = uow;
            _voucherPolicy = voucherPolicy;
        }

        public async Task<RedeemVoucherResultDTO> HandleAsync(int campaignId, CancellationToken ct = default)
        {
            await _uow.BeginTransactionAsync(ct);
            try
            {
                var customer = await _customerRepo.Query(asNoTracking: false)
                    .FirstOrDefaultAsync(x => x.IDAccount == _currentUser.UserId, ct)
                    ?? throw new KeyNotFoundException("Khong tim thay thong tin khach hang.");

                var campaign = await _campaignRepo.Query(asNoTracking: false)
                    .FirstOrDefaultAsync(x => x.VoucherCampaignId == campaignId, ct)
                    ?? throw new KeyNotFoundException($"Khong tim thay voucher campaign '{campaignId}'.");

                var nowUtc = DateTime.UtcNow;
                _voucherPolicy.EnsureCustomerCanRedeem(customer, campaign, nowUtc);

                customer.AvailablePoint -= campaign.PointCost;
                campaign.RedeemedQuantity += 1;

                var customerVoucher = new CustomerVoucher
                {
                    VoucherCampaignId = campaign.VoucherCampaignId,
                    CustomerId = customer.CustomerID,
                    Code = _voucherPolicy.GenerateVoucherCode(campaign),
                    Status = CustomerVoucherStatus.Unused,
                    RedeemedAtUtc = nowUtc,
                    ExpiredAtUtc = campaign.EndAtUtc
                };

                await _customerVoucherRepo.AddAsync(customerVoucher, ct);
                await _uow.SaveChangesAsync(ct);

                await _pointTransactionRepo.AddAsync(new PointTransaction
                {
                    CustomerId = customer.CustomerID,
                    Type = PointTransactionType.RedeemVoucher,
                    DeltaPoint = -campaign.PointCost,
                    BalanceAfter = customer.AvailablePoint,
                    Note = $"Redeem voucher {campaign.Name}",
                    CreatedAtUtc = nowUtc,
                    CustomerVoucherId = customerVoucher.CustomerVoucherId
                }, ct);

                _customerRepo.Update(customer);
                _campaignRepo.Update(campaign);
                await _uow.SaveChangesAsync(ct);
                await _uow.CommitAsync(ct);

                return new RedeemVoucherResultDTO(customerVoucher.CustomerVoucherId, customerVoucher.Code, customer.AvailablePoint);
            }
            catch
            {
                await _uow.RollbackAsync(ct);
                throw;
            }
        }
    }
}
