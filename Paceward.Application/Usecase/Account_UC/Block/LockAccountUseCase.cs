using UrbanStep.Application.Abstractions.AI;
using UrbanStep.Application.Common.Excecption;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Account_DTO.LockAccountDTO;
using UrbanStep.Application.UseCaseDTO.Account_DTO.LockAccountDTO.LockAccountRequest;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Account_UC.Block
{
    public class LockAccountUseCase
    {
        private readonly IRepository<Account,int> _accountRepo;
        private readonly IRepository<AccountBlock,int> _blockRepo;

        public LockAccountUseCase(IRepository<Account, int> accountRepo, 
            IRepository<AccountBlock, int> blockRepo)
        {
            _accountRepo = accountRepo;
            _blockRepo = blockRepo;
        }

        public async Task<AccountLockOutput> ExecuteAsync(AccountLockInput input, CancellationToken ct)
        {
            if (string.IsNullOrWhiteSpace(input.req.Reason))
                throw new ValidationException("Reason is required.");

            var now = DateTime.UtcNow;

            var account = await _accountRepo.GetByIdAsync(input.accountId, ct);

            if (account == null)
                throw new NotFoundException("Account not found.");

            // Update current state
            account.IsLocked = true;
            account.LockedUntilUtc = input.req.ToUtc;
            account.LockReason = input.req.Reason.Trim();
            account.LockUpdatedAtUtc = now;
            account.LockUpdatedBy = input.actorId;

            _accountRepo.Update(account);

            var block = AccountBlock.Create(
               accountId: input.accountId,
               fromUtc: now,
               toUtc: input.req.ToUtc
            );
            await _blockRepo.AddAsync(block, ct);

            await _accountRepo.SaveChangesAsync(ct);

            return new AccountLockOutput(
                AccountId: account.IDAccount,
                IsLocked: account.IsLocked,
                LockedUntilUtc: account.LockedUntilUtc,
                LockReason: account.LockReason,
                LockUpdatedAtUtc: account.LockUpdatedAtUtc,
                LockUpdatedBy: account.LockUpdatedBy
            );
        }
    }
}
