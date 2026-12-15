using Newtonsoft.Json;
using UrbanStep.Application.Services.Facebook.Interfaces;
using UrbanStep.Application.Services.Facebook.Models;

namespace UrbanStep.Application.Services.Facebook
{
    public class FacebookAuthService : IFacebookAuthService
    {
        // ... (Giữ nguyên các URL constant)
        private const string UserInfoUrl = "https://graph.facebook.com/me?fields=first_name,last_name,picture,email&access_token={0}";
        private readonly IHttpClientFactory _httpClientFactory;

        public FacebookAuthService(IHttpClientFactory httpClientFactory)
        {
            _httpClientFactory = httpClientFactory;
        }

        public async Task<FacebookUserInfoResult> GetUserInfoAsync(string accessToken)
        {
            var client = _httpClientFactory.CreateClient();
            var response = await client.GetAsync(string.Format(UserInfoUrl, accessToken));

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception("Facebook Access Token không hợp lệ hoặc đã hết hạn.");
            }

            var result = await response.Content.ReadAsStringAsync();

            // Deserialize vào class model bạn vừa tách
            var data = JsonConvert.DeserializeObject<FacebookUserObj>(result);

            return new FacebookUserInfoResult
            {
                FirstName = data.first_name,
                LastName = data.last_name,
                Email = data.email,
                FacebookId = data.id,
                AvatarUrl = data.picture?.data?.url
            };
        }
    }
}