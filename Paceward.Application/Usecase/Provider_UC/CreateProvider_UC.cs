using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Patterns.TemplateMethod.AdminCrud;
using UrbanStep.Application.Usecase.Provider_UC.Contexts;
using UrbanStep.Application.UseCaseDTO.Provider_DTO;
using UrbanStep.Domain.Entity.EProvider;

namespace UrbanStep.Application.Usecase.Provider_UC
{
    public sealed class CreateProvider_UC : AdminMutationTemplate<CreateProviderContext, ProviderOutput>
    {
        private readonly IRepository<Provider, long> _repo;
        private readonly IUnitOfWorkApplication _uow;

        public CreateProvider_UC(IRepository<Provider, long> repo, IUnitOfWorkApplication uow)
        {
            _repo = repo;
            _uow = uow;
        }

        public Task<ProviderOutput> HandleAsync(ProviderInput input, CancellationToken ct = default)
            => ExecuteTemplateAsync(new CreateProviderContext(input), ct);

        protected override async Task ValidateAsync(CreateProviderContext context, CancellationToken ct)
        {
            context.ProviderName = context.Input.ProviderName.Trim();

            var exists = await _repo.Query()
                .AnyAsync(x => x.ProviderName == context.ProviderName, ct);

            if (exists)
                throw new InvalidOperationException("ProviderName already exists.");
        }

        protected override async Task<ProviderOutput> ApplyAsync(CreateProviderContext context, CancellationToken ct)
        {
            context.Entity = context.Input.ToEnity();
            context.Entity.ProviderName = context.ProviderName;
            await _repo.AddAsync(context.Entity, ct);
            return context.Entity.ToResult();
        }

        protected override Task PersistAsync(CreateProviderContext context, ProviderOutput result, CancellationToken ct)
            => _uow.SaveChangesAsync(ct);
    }
}
