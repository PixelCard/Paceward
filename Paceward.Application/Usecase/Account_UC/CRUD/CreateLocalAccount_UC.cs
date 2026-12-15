using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Management;
using UrbanStep.Application.Usecase.Account_UC.Helpers;
using UrbanStep.Domain.Entity.EAccount;
using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.Usecase.Account_UC.CRUD
{
    public sealed class CreateLocalAccount_UC
    {
        private readonly IRepository<Account, int> _accountRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly IRepository<Role, int> _roleRepo;
        private readonly IPasswordHasher<Account> _passwordHasher;
        private readonly IUnitOfWorkApplication _uow;

        public CreateLocalAccount_UC(
            IRepository<Account, int> accountRepo,
            IRepository<Customer, int> customerRepo,
            IRepository<Role, int> roleRepo,
            IPasswordHasher<Account> passwordHasher,
            IUnitOfWorkApplication uow)
        {
            _accountRepo = accountRepo;
            _customerRepo = customerRepo;
            _roleRepo = roleRepo;
            _passwordHasher = passwordHasher;
            _uow = uow;
        }

        public async Task<AccountManagementDetailDTO> HandleAsync(CreateLocalAccountRequestDTO input, CancellationToken ct = default)
        {
            var email = AccountAuthHelper.NormalizeEmail(input.Email);
            AccountAuthHelper.ValidatePassword(input.TemporaryPassword, nameof(input.TemporaryPassword));

            if (string.IsNullOrWhiteSpace(email))
                throw new ArgumentException("Email khong hop le.");

            if (await _accountRepo.AnyAsync(x => x.Email == email, ct))
                throw new InvalidOperationException("Email da ton tai.");

            var role = await _roleRepo.GetByIdAsync(input.IDRole, ct)
                ?? throw new KeyNotFoundException("Khong tim thay role.");

            await _uow.BeginTransactionAsync(ct);
            try
            {
                var account = new Account
                {
                    Email = email,
                    IDRole = role.IDRole
                };
                account.PasswordHash = _passwordHasher.HashPassword(account, input.TemporaryPassword);

                await _accountRepo.AddAsync(account, ct);
                await _uow.SaveChangesAsync(ct);

                var customer = Customer.create(
                    img: null,
                    name: string.IsNullOrWhiteSpace(input.Name) ? email : input.Name.Trim(),
                    description: null,
                    address: input.AddressLine1?.Trim() ?? string.Empty,
                    sdt: input.PhoneNumber?.Trim(),
                    date: input.BirthDate ?? DateTime.UtcNow,
                    idAccount: account.IDAccount,
                    addressLine2: input.AddressLine2?.Trim());

                if (input.CustomerRank.HasValue)
                    customer.Rank = input.CustomerRank.Value;

                await _customerRepo.AddAsync(customer, ct);
                await _uow.SaveChangesAsync(ct);
                await _uow.CommitAsync(ct);

                return new AccountManagementDetailDTO(
                    account.IDAccount,
                    account.Email ?? string.Empty,
                    role.IDRole,
                    role.TenRole,
                    account.IsLocked,
                    string.Empty,
                    true,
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
