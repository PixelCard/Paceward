namespace UrbanStep.Application.Payment.Model
{
    public sealed class PaymentGatewayInitResult
    {
        public string PaymentCode { get; set; } = string.Empty;
        public string TxnRef { get; set; } = string.Empty;
        public bool Success { get; set; }
        public bool RequiresRedirect { get; set; }
        public string? RedirectUrl { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}
