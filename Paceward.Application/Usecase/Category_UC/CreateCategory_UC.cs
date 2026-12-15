using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Patterns.TemplateMethod.AdminCrud;
using UrbanStep.Application.Usecase.Category_UC.Contexts;
using UrbanStep.Application.UseCaseDTO.Category_DTO;
using UrbanStep.Domain.Entity.ECategory;

namespace UrbanStep.Application.Usecase.Category_UC
{
    public sealed class CreateCategory_UC : AdminMutationTemplate<CreateCategoryContext, CategoryOutput>
    {
        private readonly IRepository<Accessories, long> _repo;
        private readonly IUnitOfWorkApplication _uow;

        public CreateCategory_UC(IRepository<Accessories, long> repo, IUnitOfWorkApplication uow)
        {
            _repo = repo;
            _uow = uow;
        }

        public Task<CategoryOutput> HandleAsync(CategoryInput input, CancellationToken ct = default)
            => ExecuteTemplateAsync(new CreateCategoryContext(input), ct);

        protected override async Task ValidateAsync(CreateCategoryContext context, CancellationToken ct)
        {
            context.CategoryName = context.Input.name.Trim();

            var exists = await _repo.Query()
                .AnyAsync(x => x.Name == context.CategoryName, ct);

            if (exists)
                throw new InvalidOperationException("Category name already exists.");
        }

        protected override async Task<CategoryOutput> ApplyAsync(CreateCategoryContext context, CancellationToken ct)
        {
            context.Entity = context.Input.ToEntity();
            context.Entity.Name = context.CategoryName;
            await _repo.AddAsync(context.Entity, ct);
            return context.Entity.ToResult();
        }

        protected override Task PersistAsync(CreateCategoryContext context, CategoryOutput result, CancellationToken ct)
            => _uow.SaveChangesAsync(ct);
    }
}
