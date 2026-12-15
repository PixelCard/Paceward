using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Patterns.TemplateMethod.AdminCrud;
using UrbanStep.Application.Usecase.Role_UC.Contexts;
using UrbanStep.Application.UseCaseDTO.Role_DTO;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Role_UC
{
    public sealed class CreateRole_UC : AdminMutationTemplate<CreateRoleContext, RoleOutputDTO>
    {
        private readonly IRepository<Role, int> _repo;

        public CreateRole_UC(IRepository<Role, int> repo)
        {
            _repo = repo;
        }

        public Task<RoleOutputDTO> HandleAsync(RoleDTOInput input, CancellationToken ct = default)
            => ExecuteTemplateAsync(new CreateRoleContext(input), ct);

        protected override async Task ValidateAsync(CreateRoleContext context, CancellationToken ct)
        {
            context.RoleName = context.Input.TenRole?.Trim() ?? string.Empty;
            if (string.IsNullOrWhiteSpace(context.RoleName))
                throw new ArgumentException("TenRole is required.");

            var existed = await _repo.AnyAsync(x => x.TenRole == context.RoleName, ct);
            if (existed)
                throw new InvalidOperationException("Role name already exists.");
        }

        protected override async Task<RoleOutputDTO> ApplyAsync(CreateRoleContext context, CancellationToken ct)
        {
            context.Entity = context.Input.ToEnity();
            context.Entity.TenRole = context.RoleName;
            await _repo.AddAsync(context.Entity, ct);
            return context.Entity.ToResult();
        }

        protected override Task PersistAsync(CreateRoleContext context, RoleOutputDTO result, CancellationToken ct)
            => _repo.SaveChangesAsync(ct);
    }
}
