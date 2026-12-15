namespace UrbanStep.Application.UseCaseDTO.OrderDTO.CheckoutCod
{
    public sealed class CheckoutCodBodyDTO
    {
        public string PaymentCode { get; set; } = "COD";
        public string? OrderNote { get; set; }
        public int? CustomerVoucherId { get; set; }
        public string? GuestName { get; set; }
        public string? GuestPhone { get; set; }
        public string? GuestEmail { get; set; }
        public string? GuestAddress { get; set; }
        public string? GuestAddressLine2 { get; set; }
        public List<CheckoutCodGuestItemDTO> GuestItems { get; set; } = new();
    }

    public sealed class CheckoutCodGuestItemDTO
    {
        public int ProductVariantId { get; set; }
        public int? OptionalValueId { get; set; }
        public int Quantity { get; set; }
    }
}
