using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Management;
using UrbanStep.Application.Usecase.Account_UC.Helpers;
using UrbanStep.Domain.Entity.EAccount;
using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.Usecase.Account_UC.CRUD
{
    public sealed class UpdateManagedAccount_UC
    {
        private readonly IRepository<Account, int> _accountRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly IRepository<Role, int> _roleRepo;
        private readonly IUnitOfWorkApplication _uow;

        public UpdateManagedAccount_UC(
            IRepository<Account, int> accountRepo,
            IRepository<Customer, int> customerRepo,
            IRepository<Role, int> roleRepo,
            IUnitOfWorkApplication uow)
        {
            _accountRepo = accountRepo;
            _customerRepo = customerRepo;
            _roleRepo = roleRepo;
            _uow = uow;
        }

        public async Task<AccountManagementDetailDTO> HandleAsync(int accountId, UpdateManagedAccountRequestDTO input, CancellationToken ct = default)
        {
            var email = AccountAuthHelper.NormalizeEmail(input.Email);
            if (string.IsNullOrWhiteSpace(email))
                throw new ArgumentException("Email khong hop le.");

            var account = await _accountRepo.Query(asNoTracking: false)
                .Include(x => x.Role)
                .Include(x => x.AccountLogins)
                .Include(x => x.Customer)
                .FirstOrDefaultAsync(x => x.IDAccount == accountId, ct)
                ?? throw new KeyNotFoundException("Khong tim thay tai khoan.");

            if (await _accountRepo.AnyAsync(x => x.IDAccount != accountId && x.Email == email, ct))
                throw new InvalidOperationException("Email da ton tai.");

            var role = await _roleRepo.GetByIdAsync(input.IDRole, ct)
                ?? throw new KeyNotFoundException("Khong tim thay role.");

            await _uow.BeginTransactionAsync(ct);
            try
            {
                account.Email = email;
                account.IDRole = role.IDRole;
                _accountRepo.Update(account);

                var customer = account.Customer;
                if (customer is null)
                {
                    customer = Customer.create(
                        img: null,
                        name: string.IsNullOrWhiteSpace(input.Name) ? email : input.Name.Trim(),
                        description: null,
                        address: input.AddressLine1?.Trim() ?? string.Empty,
                        sdt: input.PhoneNumber?.Trim(),
                        date: input.BirthDate ?? DateTime.UtcNow,
                        idAccount: account.IDAccount,
                        addressLine2: input.AddressLine2?.Trim());
                    await _customerRepo.AddAsync(customer, ct);
                }
                else
                {
                    customer.Name = string.IsNullOrWhiteSpace(input.Name) ? customer.Name : input.Name.Trim();
                    customer.sdt = input.PhoneNumber?.Trim();
                    customer.address = input.AddressLine1?.Trim() ?? string.Empty;
                    customer.AddressLine2 = input.AddressLine2?.Trim();
                    customer.Date = input.BirthDate ?? customer.Date;
                    if (input.CustomerRank.HasValue)
                        customer.Rank = input.CustomerRank.Value;
                    _customerRepo.Update(customer);
                }

                await _uow.SaveChangesAsync(ct);
                await _uow.CommitAsync(ct);

                return new AccountManagementDetailDTO(
                    account.IDAccount,
                    account.Email ?? string.Empty,
                    role.IDRole,
                    role.TenRole,
                    account.IsLocked,
                    string.Join(",", account.AccountLogins.Select(x => x.LoginProvider).Distinct().OrderBy(x => x)),
                    !string.IsNullOrWhiteSpace(account.PasswordHash),
                    customer.Name,
                    customer.sdt,
                    customer.address,
                    customer.AddressLine2,
                    customer.Date,
                    customer.Rank,
                    customer.MemberPoint
                );
            }
            catch
            {
                await _uow.RollbackAsync(ct);
                throw;
            }
        }
    }
}
