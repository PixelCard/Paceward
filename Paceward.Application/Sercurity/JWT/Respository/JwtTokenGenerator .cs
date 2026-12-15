using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using UrbanStep.Application.Sercurity.JWT.Enity;
using UrbanStep.Application.Sercurity.JWT.Interface;
using UrbanStep.Domain.Entity.EAccount;


namespace UrbanStep.Application.Sercurity.JWT.Respository
{
    public class JwtTokenGenerator : IJwtTokenGenerator
    {
        private readonly JwtOptions _opt;
        public JwtTokenGenerator(IOptions<JwtOptions> opt)
        {
            _opt = opt.Value;
        }

        public string Generate(Account account)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_opt.Key));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var roleName = account.Role?.TenRole ?? "Customer";

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, account.IDAccount.ToString()),
                new Claim(ClaimTypes.NameIdentifier, account.IDAccount.ToString()),
                new Claim(ClaimTypes.Role, roleName),
                new Claim("rid", (account.IDRole ?? 0).ToString())
            };

            if (!string.IsNullOrWhiteSpace(account.Email))
            {
                claims.Add(new Claim(ClaimTypes.Email, account.Email));
            }

            var token = new JwtSecurityToken(
                issuer: _opt.Issuer,
                audience: _opt.Audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(_opt.ExpireMinutes),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public JwtGenResult GenerateWithJti(Account account)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_opt.Key));

            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var roleName = account.Role?.TenRole ?? "Customer";

            var jti = Guid.NewGuid().ToString("N"); // hoặc "D" đều ok

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, account.IDAccount.ToString()),
                new Claim(ClaimTypes.NameIdentifier, account.IDAccount.ToString()),
                new Claim(ClaimTypes.Role, roleName),
                new Claim("rid", (account.IDRole ?? 0).ToString()),

                new Claim(JwtRegisteredClaimNames.Jti, jti)
            };

            if (!string.IsNullOrEmpty(account.Email))
            {
                claims.Add(new Claim(ClaimTypes.Email, account.Email));
            }

            var token = new JwtSecurityToken(
                issuer: _opt.Issuer,
                audience: _opt.Audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(_opt.ExpireMinutes),
                signingCredentials: creds
            );

            var accessToken = new JwtSecurityTokenHandler().WriteToken(token);
            return new JwtGenResult(accessToken, jti);
        }
    }
}
