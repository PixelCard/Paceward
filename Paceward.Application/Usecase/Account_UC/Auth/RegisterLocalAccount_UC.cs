using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Auth;
using UrbanStep.Application.Usecase.Account_UC.Helpers;
using UrbanStep.Domain.Entity.EAccount;
using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.Usecase.Account_UC.Auth
{
    public sealed class RegisterLocalAccount_UC
    {
        private readonly IRepository<Account, int> _accountRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly IRepository<Role, int> _roleRepo;
        private readonly IPasswordHasher<Account> _passwordHasher;
        private readonly IUnitOfWorkApplication _uow;

        public RegisterLocalAccount_UC(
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

        public async Task HandleAsync(RegisterLocalAccountRequestDTO input, CancellationToken ct = default)
        {
            var email = AccountAuthHelper.NormalizeEmail(input.Email);
            AccountAuthHelper.ValidatePassword(input.Password);

            if (string.IsNullOrWhiteSpace(email))
                throw new ArgumentException("Email khong hop le.");

            if (await _accountRepo.AnyAsync(x => x.Email == email, ct))
                throw new InvalidOperationException("Email da ton tai.");

            var customerRole = await _roleRepo.Query(asNoTracking: true)
                .FirstOrDefaultAsync(
                    x => x.IDRole == (int)RoleName.Customer || x.TenRole == nameof(RoleName.Customer),
                    ct)
                ?? throw new KeyNotFoundException("Khong tim thay role Customer.");

            await _uow.BeginTransactionAsync(ct);
            try
            {
                var account = new Account
                {
                    Email = email,
                    IDRole = customerRole.IDRole
                };
                account.PasswordHash = _passwordHasher.HashPassword(account, input.Password);

                await _accountRepo.AddAsync(account, ct);
                await _uow.SaveChangesAsync(ct);

                var customer = Customer.create(
                    img: null,
                    name: string.IsNullOrWhiteSpace(input.Name) ? email : input.Name.Trim(),
                    description: null,
                    address: string.Empty,
                    sdt: input.PhoneNumber?.Trim(),
                    date: DateTime.UtcNow,
                    idAccount: account.IDAccount,
                    addressLine2: null);

                await _customerRepo.AddAsync(customer, ct);
                await _uow.SaveChangesAsync(ct);
                await _uow.CommitAsync(ct);
            }
            catch
            {
                await _uow.RollbackAsync(ct);
                throw;
            }
        }
    }
}
