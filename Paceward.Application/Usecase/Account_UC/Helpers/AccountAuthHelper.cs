using System.Security.Cryptography;
using System.Text;

namespace UrbanStep.Application.Usecase.Account_UC.Helpers
{
    internal static class AccountAuthHelper
    {
        public static string NormalizeEmail(string? email)
            => (email ?? string.Empty).Trim().ToLowerInvariant();

        public static void ValidatePassword(string? password, string fieldName = "Password")
        {
            var value = password ?? string.Empty;
            if (string.IsNullOrWhiteSpace(value))
                throw new ArgumentException($"{fieldName} khong duoc de trong.", fieldName);

            if (value.Length < 6)
                throw new ArgumentException($"{fieldName} phai co it nhat 6 ky tu.", fieldName);
        }

        public static string GenerateRefreshTokenString()
        {
            var randomNumber = new byte[32];
            using var rng = RandomNumberGenerator.Create();
            rng.GetBytes(randomNumber);
            return Convert.ToBase64String(randomNumber);
        }

        public static string Sha256(string input)
        {
            using var sha = SHA256.Create();
            var bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(input));
            return Convert.ToHexString(bytes);
        }

        public static string GenerateResetToken()
            => Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
    }
}
