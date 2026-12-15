using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.Excecption;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Account_DTO.LockAccountDTO;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Account_UC.Block
{
    public class UnlockAccountUseCase
    {
        private readonly IRepository<Account, int> _accountRepo;
        private readonly IRepository<AccountBlock, int> _blockRepo;

        public UnlockAccountUseCase(IRepository<Account, int> accountRepo, IRepository<AccountBlock, int> blockRepo)
        {
            _accountRepo = accountRepo;
            _blockRepo = blockRepo;
        }

        public async Task<AccountLockOutput> ExecuteAsync(AccontUnclockInput input,CancellationToken ct)
        {
            if (string.IsNullOrWhiteSpace(input.req.Reason))
                throw new ValidationException("Reason is required.");

            var now = DateTime.UtcNow;

            var account = await _accountRepo.GetByIdAsync(input.accountId, ct);
            if (account == null)
                throw new NotFoundException("Account not found.");

            // ✅ Update account
            account.IsLocked = false;
            account.LockedUntilUtc = null;
            account.LockReason = input.req.Reason.Trim();
            account.LockUpdatedAtUtc = now;
            account.LockUpdatedBy = input.actorId;

            _accountRepo.Update(account);

            // ✅ Close active block (history)
            var activeBlock = await _blockRepo.Query()
                .Where(b => b.IDAccount == input.accountId
                         && b.BlockFromUtc <= now
                         && (b.BlockToUtc == null || b.BlockToUtc > now))
                .OrderByDescending(b => b.BlockFromUtc)
                .FirstOrDefaultAsync(ct);

            if (activeBlock != null)
            {
                activeBlock.BlockToUtc = now;
                _blockRepo.Update(activeBlock);
            }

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
