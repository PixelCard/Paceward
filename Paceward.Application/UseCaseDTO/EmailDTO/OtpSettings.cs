using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.UseCaseDTO.EmailDTO
{
    public sealed class OtpSettings
    {
        public int ExpireMinutes { get; init; } = 5;
        public int CooldownSeconds { get; init; } = 60;
        public int MaxFailed { get; init; } = 5;
        public string SecretKey { get; init; } = ""; 
    }
}
