using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.Common.User
{
    public class CurrentUser : ICurrentUser
    {
        private readonly IHttpContextAccessor _http;
        public CurrentUser(IHttpContextAccessor http) => _http = http;

        public int UserId
        {
            get
            {
                var idValue =
                    _http.HttpContext?.User?.FindFirstValue(ClaimTypes.NameIdentifier)
                    ?? _http.HttpContext?.User?.FindFirstValue("sub");

                if (string.IsNullOrWhiteSpace(idValue))
                {
                    throw new UnauthorizedAccessException("Missing user identifier claim.");
                }

                if (!int.TryParse(idValue, out var userId))
                {
                    throw new UnauthorizedAccessException("Invalid user identifier claim.");
                }

                return userId;
            }
        }
    }
}
