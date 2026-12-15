using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Patterns.TemplateMethod.AdminCrud;
using UrbanStep.Application.Usecase.Category_UC.Contexts;
using UrbanStep.Application.UseCaseDTO.Category_DTO;
using UrbanStep.Application.UseCaseDTO.Category_DTO.Update;
using UrbanStep.Domain.Entity.ECategory;

namespace UrbanStep.Application.Usecase.Category_UC
{
    public sealed class UpdateCategory_UC : AdminMutationTemplate<UpdateCategoryContext, CategoryOutput>
    {
        private readonly IRepository<Accessories, long> _repo;
        private readonly IUnitOfWorkApplication _uow;

        public UpdateCategory_UC(IRepository<Accessories, long> repo, IUnitOfWorkApplication uow)
        {
            _repo = repo;
            _uow = uow;
        }

        public Task<CategoryOutput> HandleAsync(long id, CategoryUpdateInput input, CancellationToken ct = default)
            => ExecuteTemplateAsync(new UpdateCategoryContext(id, input), ct);

        protected override async Task ValidateAsync(UpdateCategoryContext context, CancellationToken ct)
        {
            context.Entity = await _repo.GetByIdAsync(context.CategoryId, ct);
            if (context.Entity is null)
                throw new KeyNotFoundException($"Category id={context.CategoryId} was not found.");

            context.CategoryName = context.Input.name.Trim();

            var usedByOther = await _repo.Query()
                .AnyAsync(x => x.Name == context.CategoryName && x.AccessoriesID != context.CategoryId, ct);

            if (usedByOther)
                throw new InvalidOperationException("Category name already exists.");
        }

        protected override Task<CategoryOutput> ApplyAsync(UpdateCategoryContext context, CancellationToken ct)
        {
            context.Entity!.Name = context.CategoryName;
            _repo.Update(context.Entity);
            return Task.FromResult(context.Entity.ToResult());
        }

        protected override Task PersistAsync(UpdateCategoryContext context, CategoryOutput result, CancellationToken ct)
            => _uow.SaveChangesAsync(ct);
    }
}
