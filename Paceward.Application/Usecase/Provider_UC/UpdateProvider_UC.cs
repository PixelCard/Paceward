using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Patterns.TemplateMethod.AdminCrud;
using UrbanStep.Application.Usecase.Provider_UC.Contexts;
using UrbanStep.Application.UseCaseDTO.Provider_DTO;
using UrbanStep.Application.UseCaseDTO.Provider_DTO.Update;
using UrbanStep.Domain.Entity.EProvider;

namespace UrbanStep.Application.Usecase.Provider_UC
{
    public sealed class UpdateProvider_UC : AdminMutationTemplate<UpdateProviderContext, ProviderOutput>
    {
        private readonly IRepository<Provider, long> _repo;
        private readonly IUnitOfWorkApplication _uow;

        public UpdateProvider_UC(IRepository<Provider, long> repo, IUnitOfWorkApplication uow)
        {
            _repo = repo;
            _uow = uow;
        }

        public Task<ProviderOutput> HandleAsync(
            long providerId,
            ProviderUpdateInput input,
            CancellationToken ct = default)
            => ExecuteTemplateAsync(new UpdateProviderContext(providerId, input), ct);

        protected override async Task ValidateAsync(UpdateProviderContext context, CancellationToken ct)
        {
            context.Entity = await _repo.GetByIdAsync(context.ProviderId, ct);
            if (context.Entity is null)
                throw new KeyNotFoundException($"Provider {context.ProviderId} not found.");

            context.ProviderName = context.Input.ProviderName.Trim();

            var usedByOther = await _repo.Query()
                .AnyAsync(x => x.ProviderName == context.ProviderName && x.ProviderID != context.ProviderId, ct);

            if (usedByOther)
                throw new InvalidOperationException("ProviderName already exists.");
        }

        protected override Task<ProviderOutput> ApplyAsync(UpdateProviderContext context, CancellationToken ct)
        {
            context.Entity!.ProviderName = context.ProviderName;
            _repo.Update(context.Entity);
            return Task.FromResult(context.Entity.ToResult());
        }

        protected override Task PersistAsync(UpdateProviderContext context, ProviderOutput result, CancellationToken ct)
            => _uow.SaveChangesAsync(ct);
    }
}
