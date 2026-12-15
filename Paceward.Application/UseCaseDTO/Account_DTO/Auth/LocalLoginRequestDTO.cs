namespace UrbanStep.Application.UseCaseDTO.Account_DTO.Auth
{
    public sealed class LocalLoginRequestDTO
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }
}
