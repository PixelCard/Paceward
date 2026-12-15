using UrbanStep.Application.UseCaseDTO.Role_DTO;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Role_UC.Contexts
{
    public sealed class CreateRoleContext
    {
        public CreateRoleContext(RoleDTOInput input) => Input = input;

        public RoleDTOInput Input { get; }
        public string RoleName { get; set; } = string.Empty;
        public Role? Entity { get; set; }
    }
}
