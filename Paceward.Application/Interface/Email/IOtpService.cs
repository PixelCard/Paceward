using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.Interface.Email
{
    public interface IOtpService
    {
        string GenerateNumericCode(int length = 6);
        string Hash(string email, string otp, string secretKey);
    }
}
