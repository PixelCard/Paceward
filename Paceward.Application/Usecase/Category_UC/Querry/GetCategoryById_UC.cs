using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Category_DTO;
using UrbanStep.Domain.Entity.ECategory;

namespace UrbanStep.Application.Usecase.Category_UC
{
    public sealed class GetCategoryById_UC
    {
        private readonly IRepository<Accessories, long> _repo;

        public GetCategoryById_UC(IRepository<Accessories, long> repo) => _repo = repo;

        public async Task<CategoryOutput?> HandleAsync(long id, CancellationToken ct = default)
        {
            var entity = await _repo.GetByIdAsync(id, ct);
            return entity?.ToResult();
        }
    }
}
