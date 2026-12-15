using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using UrbanStep.Application.Interface.Email;

namespace UrbanStep.Infrastructure.Repositories.Email
{
    public sealed class OtpService : IOtpService
    {
        public string GenerateNumericCode(int length = 6)
        {
            // tạo code số 6 chữ số
            var max = (int)Math.Pow(10, length);
            var value = RandomNumberGenerator.GetInt32(0, max);
            return value.ToString().PadLeft(length, '0');
        }

        public string Hash(string email, string otp, string secretKey)
        {
            // HMACSHA256(email + ":" + otp)
            var input = $"{email}:{otp}";
            using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secretKey));
            var bytes = hmac.ComputeHash(Encoding.UTF8.GetBytes(input));
            return Convert.ToHexString(bytes);
        }
    }
}
