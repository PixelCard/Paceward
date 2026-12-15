namespace UrbanStep.Application.UseCaseDTO.Account_DTO.LockAccountDTO
{
    public sealed record AccountLockInput(
        int accountId,
        LockAccountRequest.LockAccountRequest req, 
        int? actorId
    );
}
