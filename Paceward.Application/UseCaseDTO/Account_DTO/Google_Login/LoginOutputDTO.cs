namespace UrbanStep.Application.UseCaseDTO.Account_DTO.Google_Login
{
    public record LoginOutputDTO(
      string AccessToken,
      string RefreshTokenRaw,
      DateTime RefreshExpiresAt,
      int AccountId,
      string Email,
      string RoleName,
      string Avatar 
  );
}
