namespace UrbanStep.Application.UseCaseDTO.Account_DTO.LockAccountDTO.LockAccountRequest
{
    public sealed record LockAccountRequest(DateTime? ToUtc, string Reason);
}
