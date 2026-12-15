using UrbanStep.Application.UseCaseDTO.Role_DTO.UpdateRole;
using UrbanStep.Domain.Entity.EAccount;


namespace UrbanStep.Application.UseCaseDTO.Role_DTO
{
    public static class RoleMapping
    {
        public static Role ToEnity(this RoleDTOInput input)
        {
            return Role.Create(
               input.TenRole
            );
        }
        public static RoleOutputDTO ToResult(this Role e)
        {
            return new RoleOutputDTO(
                e.IDRole,
                e.TenRole
             );
        }


    }
}
   

