using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Patterns.TemplateMethod.AdminCrud;
using UrbanStep.Application.Usecase.Role_UC.Contexts;
using UrbanStep.Application.UseCaseDTO.Role_DTO.DeleteRole;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Role_UC
{
    public sealed class DeleteRole_UC : AdminMutationTemplate<DeleteRoleContext, bool>
    {
        private readonly IRepository<Role, int> _repo;

        public DeleteRole_UC(IRepository<Role, int> repo)
        {
            _repo = repo;
        }

        public Task<bool> HandleAsync(DeleteRoleInput input, CancellationToken ct = default)
            => ExecuteTemplateAsync(new DeleteRoleContext(input), ct);

        protected override async Task ValidateAsync(DeleteRoleContext context, CancellationToken ct)
        {
            if (context.Input.IDRole <= 0)
                throw new ArgumentException("IDRole is invalid.");

            context.Entity = await _repo.GetByIdAsync(context.Input.IDRole, ct);
        }

        protected override Task<bool> ApplyAsync(DeleteRoleContext context, CancellationToken ct)
        {
            if (context.Entity is null)
            {
                context.Result = false;
                return Task.FromResult(false);
            }

            _repo.Remove(context.Entity);
            context.Result = true;
            return Task.FromResult(true);
        }

        protected override Task PersistAsync(DeleteRoleContext context, bool result, CancellationToken ct)
            => context.Result ? _repo.SaveChangesAsync(ct) : Task.CompletedTask;
    }
}
