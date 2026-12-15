using UrbanStep.Application.UseCaseDTO.Customer_DTO;
using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.UseCaseDTO.Customer_DTO
{
    public static class Customer_Mapping
    {
        public static Customer ToEntity(this CustomerInputDTO input)
        {
            // Hàm Create mặc định Rank là Standard (0)
            return Customer.create(
                input.IMG,
                input.Name,
                input.Description,
                input.address,
                input.sdt,
                input.Date,
                input.IDAccount
            );
        }

        public static CustomerOutputDTO ToResult(this Customer e)
        {
            return new CustomerOutputDTO(
                e.CustomerID,
                e.IMG,
                e.Name,
                e.Description,
                e.sdt,
                e.address,
                e.AddressLine2,
                e.Date,
                e.IDAccount,
                e.Rank,
                e.MemberPoint
            );
        }
    }
}
