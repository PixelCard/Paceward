namespace UrbanStep.Application.UseCaseDTO.Account_DTO.Auth
{
    public sealed class ResetPasswordRequestDTO
    {
        public string Email { get; set; } = string.Empty;
        public string? Otp { get; set; }
        public string? ResetToken { get; set; }
        public string NewPassword { get; set; } = string.Empty;
    }
}
