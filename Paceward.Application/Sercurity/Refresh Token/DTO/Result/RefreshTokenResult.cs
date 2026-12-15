using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.Sercurity.Refresh_Token.DTO.Result
{
    public sealed record class RefreshTokenResult(
        string AccessToken,
        string RefreshTokenRaw,
        string roleName,
        string identity,
        DateTime RefreshExpiresAt  
    );
}
