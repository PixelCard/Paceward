using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.UseCaseDTO.Customer_DTO
{
    public sealed record CustomerInputDTO(
        string? IMG,
        string Name,
        string? Description
        ,string address,
        string? sdt,
        DateTime Date,
        int IDAccount
        );
}
