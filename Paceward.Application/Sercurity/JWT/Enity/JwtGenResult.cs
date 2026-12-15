using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.Sercurity.JWT.Enity
{
    public sealed record JwtGenResult(string AccessToken, string Jti);
}
