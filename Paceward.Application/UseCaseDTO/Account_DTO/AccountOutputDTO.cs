namespace UrbanStep.Application.UseCaseDTO.Account_DTO
{
    public sealed record AccountOutputDTO(
        int IDAccount,
        string Email,
        int IDRole,
        string TenRole,
        bool IsLocked,
        string LoginProviders,
        string DisplayName,
        string? PhoneNumber,
        bool HasPassword
    );
}
