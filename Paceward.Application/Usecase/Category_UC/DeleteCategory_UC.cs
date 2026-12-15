using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Patterns.TemplateMethod.AdminCrud;
using UrbanStep.Application.Usecase.Category_UC.Contexts;
using UrbanStep.Domain.Entity.ECategory;

namespace UrbanStep.Application.Usecase.Category_UC
{
    public sealed class DeleteCategory_UC : AdminMutationTemplate<DeleteCategoryContext, bool>
    {
        private readonly IRepository<Accessories, long> _repo;
        private readonly IUnitOfWorkApplication _uow;

        public DeleteCategory_UC(IRepository<Accessories, long> repo, IUnitOfWorkApplication uow)
        {
            _repo = repo;
            _uow = uow;
        }

        public Task<bool> HandleAsync(long id, CancellationToken ct = default)
            => ExecuteTemplateAsync(new DeleteCategoryContext(id), ct);

        protected override async Task ValidateAsync(DeleteCategoryContext context, CancellationToken ct)
        {
            context.Entity = await _repo.GetByIdAsync(context.CategoryId, ct);
            if (context.Entity is null)
                throw new KeyNotFoundException($"Category id={context.CategoryId} was not found.");
        }

        protected override Task<bool> ApplyAsync(DeleteCategoryContext context, CancellationToken ct)
        {
            _repo.Remove(context.Entity!);
            return Task.FromResult(true);
        }

        protected override Task PersistAsync(DeleteCategoryContext context, bool result, CancellationToken ct)
            => _uow.SaveChangesAsync(ct);
    }
}
