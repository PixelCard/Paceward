using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.UseCaseDTO.Account_DTO.Management
{
    public sealed record AccountManagementDetailDTO(
        int IDAccount,
        string Email,
        int IDRole,
        string TenRole,
        bool IsLocked,
        string LoginProviders,
        bool HasPassword,
        string Name,
        string? PhoneNumber,
        string AddressLine1,
        string? AddressLine2,
        DateTime? BirthDate,
        CustomerRank? CustomerRank,
        int? MemberPoint
    );
}
