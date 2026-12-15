using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Patterns.TemplateMethod.AdminCrud;
using UrbanStep.Application.Usecase.OptionalValue_UC.Contexts;
using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO.DeleteOptionalValue_DTO;
using UrbanStep.Domain.Entity.EOptional;

namespace UrbanStep.Application.Usecase.OptionalValue_UC
{
    public sealed class DeleteOptionalValue_UC : AdminMutationTemplate<DeleteOptionalValueContext, bool>
    {
        private readonly IRepository<OptionalValue, int> _repo;

        public DeleteOptionalValue_UC(IRepository<OptionalValue, int> repo)
        {
            _repo = repo;
        }

        public Task<bool> HandleAsync(DeleteOptionalValueInput input, CancellationToken ct = default)
            => ExecuteTemplateAsync(new DeleteOptionalValueContext(input), ct);

        protected override async Task ValidateAsync(DeleteOptionalValueContext context, CancellationToken ct)
        {
            if (context.Input.Id <= 0)
                throw new ArgumentException("Id is invalid.");

            context.Entity = await _repo.GetByIdAsync(context.Input.Id, ct);
        }

        protected override Task<bool> ApplyAsync(DeleteOptionalValueContext context, CancellationToken ct)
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

        protected override Task PersistAsync(DeleteOptionalValueContext context, bool result, CancellationToken ct)
            => context.Result ? _repo.SaveChangesAsync(ct) : Task.CompletedTask;
    }
}
