using Microsoft.AspNetCore.Http;
using UrbanStep.Application.Payment.Model;

namespace UrbanStep.Application.Payment.Adapter.Client_Interface
{
    public interface IPaymentGatewayAdapter
    {
        string Code { get; }

        Task<PaymentGatewayInitResult> CreatePaymentAsync(
            PaymentGatewayInitRequest request,
            HttpContext context,
            CancellationToken ct = default);

        Task<PaymentGatewayCallbackResult> HandleCallbackAsync(
            IQueryCollection query,
            CancellationToken ct = default);
    }
}
