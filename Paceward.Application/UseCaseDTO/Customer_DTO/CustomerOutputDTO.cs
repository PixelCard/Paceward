using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.UseCaseDTO.Customer_DTO
{
    public sealed record CustomerOutputDTO(
     int IDCustomer,
     string? IMG,
     string Name,
     string? Description,
     string? sdt,
     string address,
     string? AddressLine2,
     DateTime Date,
     int IDAccount,
     CustomerRank Rank,
     int MemberPoint


    );
}
