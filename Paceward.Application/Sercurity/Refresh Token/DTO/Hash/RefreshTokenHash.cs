using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.Sercurity.Refresh_Token.DTO.Hash
{
    public static class RefreshTokenHash
    {
        public static string GenerateRaw(int bytes = 64)
        {
            var data = new byte[bytes];
            RandomNumberGenerator.Fill(data);
            return Convert.ToBase64String(data);
        }

        public static string Sha256Hex(string input)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(input));
            return Convert.ToHexString(bytes);
        }
    }
}
