namespace UrbanStep.Application.UseCaseDTO.Account_DTO.Google_Login
{
    public record GoogleLoginInputDTO(
        string Email,
        string FullName,
        string GoogleId,
        string AvatarUrl
    );
}
