using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Patterns.TemplateMethod.AdminCrud;
using UrbanStep.Application.Usecase.Provider_UC.Contexts;
using UrbanStep.Application.UseCaseDTO.Provider_DTO.Delete;
using UrbanStep.Domain.Entity.EProvider;

namespace UrbanStep.Application.Usecase.Provider_UC
{
    public sealed class DeleteProvider_UC : AdminMutationTemplate<DeleteProviderContext, bool>
    {
        private readonly IRepository<Provider, long> _repo;
        private readonly IUnitOfWorkApplication _uow;

        public DeleteProvider_UC(IRepository<Provider, long> repo, IUnitOfWorkApplication uow)
        {
            _repo = repo;
            _uow = uow;
        }

        public Task<bool> HandleAsync(ProviderDeleteInput input, CancellationToken ct = default)
            => ExecuteTemplateAsync(new DeleteProviderContext(input), ct);

        protected override async Task ValidateAsync(DeleteProviderContext context, CancellationToken ct)
        {
            context.Entity = await _repo.GetByIdAsync(context.Input.ProviderID, ct);
            if (context.Entity is null)
                throw new KeyNotFoundException($"Provider with ID = {context.Input.ProviderID} was not found.");
        }

        protected override Task<bool> ApplyAsync(DeleteProviderContext context, CancellationToken ct)
        {
            _repo.Remove(context.Entity!);
            return Task.FromResult(true);
        }

        protected override Task PersistAsync(DeleteProviderContext context, bool result, CancellationToken ct)
            => _uow.SaveChangesAsync(ct);
    }
}
