using Microsoft.AspNetCore.Http;
using UrbanStep.Application.Payment.Adapter.Client_Interface;
using UrbanStep.Application.Payment.Adapter.Sevices;
using UrbanStep.Application.Payment.Model;
using UrbanStep.Application.Payment.VNPAY.Entity;

namespace UrbanStep.Application.Payment.Adapter.Class_Adapte.GateWay
{
    public sealed class VnPayGatewayAdapter : IPaymentGatewayAdapter
    {
        private readonly IVnPayService _vnPayService;

        public VnPayGatewayAdapter(IVnPayService vnPayService)
        {
            _vnPayService = vnPayService;
        }

        public string Code => "VNPAY";

        public Task<PaymentGatewayInitResult> CreatePaymentAsync(
            PaymentGatewayInitRequest request,
            HttpContext context,
            CancellationToken ct = default)
        {
            if (request.Amount <= 0m)
                throw new ArgumentException("Amount must be greater than 0.");

            if (string.IsNullOrWhiteSpace(request.TxnRef))
                throw new ArgumentException("TxnRef is required.");

            var paymentInformation = new PaymentInformation
            {
                OrderId = request.OrderId ?? 0,
                TxnRef = request.TxnRef.Trim(),
                Amount = request.Amount,
                OrderDescription = request.OrderDescription,
                OrderType = request.OrderType
            };

            var url = _vnPayService.CreatePaymentUrl(paymentInformation, context);

            return Task.FromResult(new PaymentGatewayInitResult
            {
                PaymentCode = Code,
                TxnRef = paymentInformation.TxnRef,
                Success = true,
                RequiresRedirect = true,
                RedirectUrl = url,
                Message = "VNPAY payment URL created."
            });
        }

        public Task<PaymentGatewayCallbackResult> HandleCallbackAsync(
            IQueryCollection query,
            CancellationToken ct = default)
        {
            var rs = _vnPayService.PaymentExecute(query);

            return Task.FromResult(new PaymentGatewayCallbackResult
            {
                PaymentCode = Code,
                Success = rs.Success,
                ResponseCode = rs.VnPayResponseCode ?? string.Empty,
                TransactionId = rs.TransactionId,
                OrderReference = rs.OrderId,
                Message = rs.Success
                    ? "VNPAY callback verified and successful."
                    : "VNPAY callback invalid or payment failed."
            });
        }
    }
}
