using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.UseCaseDTO.Account_DTO.LockAccountDTO
{
    public sealed record AccountLockOutput
    (
            int AccountId,
            bool IsLocked,
            DateTime? LockedUntilUtc,
            string? LockReason,
            DateTime? LockUpdatedAtUtc,
            int? LockUpdatedBy
    );
}
