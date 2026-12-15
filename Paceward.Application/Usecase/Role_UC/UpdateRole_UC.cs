using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Patterns.TemplateMethod.AdminCrud;
using UrbanStep.Application.Usecase.Role_UC.Contexts;
using UrbanStep.Application.UseCaseDTO.Role_DTO;
using UrbanStep.Application.UseCaseDTO.Role_DTO.UpdateRole;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Role_UC
{
    public sealed class UpdateRole_UC : AdminMutationTemplate<UpdateRoleContext, RoleOutputDTO>
    {
        private readonly IRepository<Role, int> _repo;

        public UpdateRole_UC(IRepository<Role, int> repo)
        {
            _repo = repo;
        }

        public Task<RoleOutputDTO> HandleAsync(UpdateRoleDTO input, CancellationToken ct = default)
            => ExecuteTemplateAsync(new UpdateRoleContext(input), ct);

        protected override async Task ValidateAsync(UpdateRoleContext context, CancellationToken ct)
        {
            if (context.Input.IDRole <= 0)
                throw new ArgumentException("IDRole is invalid.");

            context.RoleName = context.Input.TenRole?.Trim() ?? string.Empty;
            if (string.IsNullOrWhiteSpace(context.RoleName))
                throw new ArgumentException("TenRole is required.");

            context.Entity = await _repo.GetByIdAsync(context.Input.IDRole, ct);
            if (context.Entity is null)
                throw new KeyNotFoundException($"Role {context.Input.IDRole} was not found.");

            var existed = await _repo.AnyAsync(
                x => x.IDRole != context.Input.IDRole && x.TenRole == context.RoleName,
                ct);

            if (existed)
                throw new InvalidOperationException("Role name already exists.");
        }

        protected override Task<RoleOutputDTO> ApplyAsync(UpdateRoleContext context, CancellationToken ct)
        {
            context.Entity!.TenRole = context.RoleName;
            _repo.Update(context.Entity);
            return Task.FromResult(context.Entity.ToResult());
        }

        protected override Task PersistAsync(UpdateRoleContext context, RoleOutputDTO result, CancellationToken ct)
            => _repo.SaveChangesAsync(ct);
    }
}
