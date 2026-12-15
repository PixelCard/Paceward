using UrbanStep.Application.UseCaseDTO.Role_DTO.DeleteRole;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Role_UC.Contexts
{
    public sealed class DeleteRoleContext
    {
        public DeleteRoleContext(DeleteRoleInput input) => Input = input;

        public DeleteRoleInput Input { get; }
        public Role? Entity { get; set; }
        public bool Result { get; set; }
    }
}
