using UrbanStep.Application.UseCaseDTO.Role_DTO.UpdateRole;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Role_UC.Contexts
{
    public sealed class UpdateRoleContext
    {
        public UpdateRoleContext(UpdateRoleDTO input) => Input = input;

        public UpdateRoleDTO Input { get; }
        public string RoleName { get; set; } = string.Empty;
        public Role? Entity { get; set; }
    }
}
