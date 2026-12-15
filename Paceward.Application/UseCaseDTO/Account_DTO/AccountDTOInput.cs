using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.UseCaseDTO.Account_DTO
{
    public sealed record AccountDTOInput(
        string? Email,
        int IDRole,
        LoginMethodName Provider
    );
}
