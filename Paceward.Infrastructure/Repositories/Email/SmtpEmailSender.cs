using System.Net.Mail;
using System.Net;
using UrbanStep.Application.Interface.Email;
using UrbanStep.Application.UseCaseDTO.EmailDTO;
using Microsoft.Extensions.Options;

namespace UrbanStep.Infrastructure.Repositories.Email
{
    public class SmtpEmailSender : IEmailSender
    {
        private readonly SmtpOptions _opt;

        public SmtpEmailSender(IOptions<SmtpOptions> options)
        {
            _opt = options.Value;
        }

        public async Task SendAsync(EmailMessage message, CancellationToken ct = default)
        {
            if (string.IsNullOrWhiteSpace(message.To))
                throw new ArgumentException("To is required.", nameof(message));

            var fromAddress = message.From ?? _opt.DefaultFrom;

            if (string.IsNullOrWhiteSpace(fromAddress))
                throw new InvalidOperationException("Missing From address.");

            using var mail = new MailMessage
            {
                From = new MailAddress(fromAddress, _opt.DefaultFromName),
                Subject = message.Subject ?? "",
                Body = message.Body ?? "",
                IsBodyHtml = message.IsHtml,
            };

            mail.To.Add(message.To);

            using var client = new SmtpClient(_opt.Host, _opt.Port)
            {
                EnableSsl = _opt.EnableSsl,
                Credentials = new NetworkCredential(_opt.Username, _opt.Password),
                DeliveryMethod = SmtpDeliveryMethod.Network,
                Timeout = 10000
            };

            await client.SendMailAsync(mail);
        }
    }
}
