namespace UrbanStep.Application.UseCaseDTO.Account_DTO.Auth
{
    public sealed class RegisterLocalAccountRequestDTO
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
    }
}
