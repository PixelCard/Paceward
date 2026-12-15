using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.UseCaseDTO.EmailDTO
{
    public sealed class SmtpOptions
    {
        public string Host { get; init; } = "";
        public int Port { get; init; } = 587;

        public bool EnableSsl { get; init; } = true;

        public string Username { get; init; } = "";
        public string Password { get; init; } = "";

        public string DefaultFrom { get; init; } = "";
        public string DefaultFromName { get; init; } = "";
    }
}
