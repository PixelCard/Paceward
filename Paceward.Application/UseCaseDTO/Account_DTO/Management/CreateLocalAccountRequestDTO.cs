using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.UseCaseDTO.Account_DTO.Management
{
    public sealed class CreateLocalAccountRequestDTO
    {
        public string Email { get; set; } = string.Empty;
        public string TemporaryPassword { get; set; } = string.Empty;
        public int IDRole { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public string? AddressLine1 { get; set; }
        public string? AddressLine2 { get; set; }
        public DateTime? BirthDate { get; set; }
        public CustomerRank? CustomerRank { get; set; }
    }
}
