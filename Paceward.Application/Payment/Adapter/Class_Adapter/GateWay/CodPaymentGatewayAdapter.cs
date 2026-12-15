using Microsoft.AspNetCore.Http;
using UrbanStep.Application.Payment.Adapter.Client_Interface;
using UrbanStep.Application.Payment.Model;

namespace UrbanStep.Application.Payment.Adapter.Class_Adapte.GateWay
{
    public sealed class CodPaymentGatewayAdapter : IPaymentGatewayAdapter
    {
        public string Code => "COD";

        public Task<PaymentGatewayInitResult> CreatePaymentAsync(
            PaymentGatewayInitRequest request,
            HttpContext context,
            CancellationToken ct = default)
        {
            if (request.Amount <= 0m)
                throw new ArgumentException("Amount must be greater than 0.");

            if (string.IsNullOrWhiteSpace(request.TxnRef))
                throw new ArgumentException("TxnRef is required.");

            return Task.FromResult(new PaymentGatewayInitResult
            {
                PaymentCode = Code,
                TxnRef = request.TxnRef.Trim(),
                Success = true,
                RequiresRedirect = false,
                RedirectUrl = null,
                Message = "COD selected. Collect payment on delivery."
            });
        }

        public Task<PaymentGatewayCallbackResult> HandleCallbackAsync(IQueryCollection query, CancellationToken ct = default)
        {
            return Task.FromResult(new PaymentGatewayCallbackResult
            {
                PaymentCode = Code,
                Success = true,
                ResponseCode = "COD_NO_CALLBACK",
                Message = "COD has no external gateway callback."
            });
        }
    }
}
