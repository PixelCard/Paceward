namespace UrbanStep.Application.UseCaseDTO.OrderDTO.CheckoutCod
{
    public sealed class CheckoutCodResultDTO
    {
        public int OrderId { get; set; }
        public string PaymentCode { get; set; } = "COD";
        public decimal GrandTotal { get; set; }
        public bool RequiresRedirect { get; set; }
        public string? RedirectUrl { get; set; }
        public string? TxnRef { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}
