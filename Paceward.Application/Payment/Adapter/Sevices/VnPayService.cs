using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using UrbanStep.Application.Payment.VNPAY.Entity;
using UrbanStep.Application.Payment.VNPAY.Libary;

namespace UrbanStep.Application.Payment.Adapter.Sevices
{
    public class VnPayService : IVnPayService
    {
        private readonly IConfiguration _configuration;

        public VnPayService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string CreatePaymentUrl(PaymentInformation model, HttpContext context)
        {
            var timeZoneId = _configuration["TimeZoneId"] ?? "SE Asia Standard Time";
            TimeZoneInfo tz;
            try
            {
                tz = TimeZoneInfo.FindSystemTimeZoneById(timeZoneId);
            }
            catch
            {
                tz = TimeZoneInfo.Utc;
            }

            var now = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, tz);

            var pay = new VnPayLibrary();
            var returnUrl = GetRequired("Vnpay:PaymentBackReturnUrl");
            var amount100 = (long)Math.Round(model.Amount * 100m, MidpointRounding.AwayFromZero);

            pay.AddRequestData("vnp_Version", GetRequired("Vnpay:Version"));
            pay.AddRequestData("vnp_Command", GetRequired("Vnpay:Command"));
            pay.AddRequestData("vnp_TmnCode", GetRequired("Vnpay:TmnCode"));
            pay.AddRequestData("vnp_Amount", amount100.ToString());
            pay.AddRequestData("vnp_CreateDate", now.ToString("yyyyMMddHHmmss"));
            pay.AddRequestData("vnp_CurrCode", GetRequired("Vnpay:CurrCode"));
            pay.AddRequestData("vnp_Locale", GetRequired("Vnpay:Locale"));
            pay.AddRequestData("vnp_OrderInfo", model.OrderDescription ?? string.Empty);
            pay.AddRequestData("vnp_OrderType", model.OrderType ?? "other");
            pay.AddRequestData("vnp_IpAddr", pay.GetIpAddress(context));
            pay.AddRequestData("vnp_ReturnUrl", returnUrl);
            pay.AddRequestData("vnp_TxnRef", model.TxnRef);

            return pay.CreateRequestUrl(GetRequired("Vnpay:BaseUrl"), GetRequired("Vnpay:HashSecret"));
        }

        public PaymentVNPAY_Response PaymentExecute(IQueryCollection collections)
        {
            var pay = new VnPayLibrary();
            return pay.GetFullResponseData(collections, GetRequired("Vnpay:HashSecret"));
        }

        private string GetRequired(string key)
        {
            var value = _configuration[key];
            if (string.IsNullOrWhiteSpace(value))
                throw new InvalidOperationException($"Missing required configuration: '{key}'.");

            return value;
        }
    }
}
