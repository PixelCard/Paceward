using UrbanStep.Application.UseCaseDTO.Account_DTO.LockAccountDTO.UnclockAccountRequest;

namespace UrbanStep.Application.UseCaseDTO.Account_DTO.LockAccountDTO
{
    public sealed record AccontUnclockInput(
        int accountId,
        UnlockAccountRequest req,
        int? actorId
    );
}
