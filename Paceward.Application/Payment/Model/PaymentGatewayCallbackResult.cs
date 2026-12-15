namespace UrbanStep.Application.Payment.Model
{
    public sealed class PaymentGatewayCallbackResult
    {
        public string PaymentCode { get; set; } = string.Empty;
        public bool Success { get; set; }
        public string ResponseCode { get; set; } = string.Empty;
        public string? TransactionId { get; set; }
        public string? OrderReference { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}
