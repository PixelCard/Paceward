namespace UrbanStep.Application.Payment.Model
{
    public sealed class PaymentGatewayInitRequest
    {
        public string PaymentCode { get; set; } = string.Empty;
        public string TxnRef { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public int? OrderId { get; set; }
        public string? OrderDescription { get; set; }
        public string? OrderType { get; set; }
    }
}
