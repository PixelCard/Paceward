namespace UrbanStep.Application.UseCaseDTO.Account_DTO.Auth
{
    public sealed class ChangePasswordRequestDTO
    {
        public string OldPassword { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }
}
