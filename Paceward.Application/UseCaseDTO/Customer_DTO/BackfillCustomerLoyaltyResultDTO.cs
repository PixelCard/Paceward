namespace UrbanStep.Application.UseCaseDTO.Customer_DTO
{
    public sealed record BackfillCustomerLoyaltyResultDTO(
        int UpdatedCustomers,
        int ProcessedDeliveredOrders
    );
}
