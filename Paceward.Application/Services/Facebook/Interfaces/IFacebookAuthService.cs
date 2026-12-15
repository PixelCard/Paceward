using UrbanStep.Application.Services.Facebook.Models;

namespace UrbanStep.Application.Services.Facebook.Interfaces
{
    public interface IFacebookAuthService
    {
        Task<FacebookUserInfoResult> GetUserInfoAsync(string accessToken);
    }
}
