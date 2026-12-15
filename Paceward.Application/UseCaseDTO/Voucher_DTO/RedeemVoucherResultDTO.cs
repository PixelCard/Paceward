namespace UrbanStep.Application.UseCaseDTO.Voucher_DTO
{
    public sealed record RedeemVoucherResultDTO(
        int CustomerVoucherId,
        string Code,
        int AvailablePoint
    );
}
