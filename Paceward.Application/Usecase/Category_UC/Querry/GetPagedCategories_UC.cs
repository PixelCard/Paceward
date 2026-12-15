using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Category_DTO;
using UrbanStep.Domain.Entity.ECategory;

namespace UrbanStep.Application.Usecase.Category_UC
{
    public sealed class GetPagedCategories_UC
    {
        private readonly IRepository<Accessories, long> _repo;

        public GetPagedCategories_UC(IRepository<Accessories, long> repo) => _repo = repo;

        public async Task<CategoryPagedResult> HandleAsync(CategoryPagedRequest req, CancellationToken ct = default)
        {
            var pageIndex = req.pageIndex < 1 ? 1 : req.pageIndex;
            var pageSize = req.pageSize < 1 ? 10 : req.pageSize;

            var q = _repo.Query(asNoTracking: true);

            if (!string.IsNullOrWhiteSpace(req.keyword))
            {
                var kw = req.keyword.Trim();
                q = q.Where(x => x.Name.Contains(kw));
            }

            var totalItems = await q.CountAsync(ct);

            var items = await q
                .OrderByDescending(x => x.AccessoriesID)
                .Skip((pageIndex - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync(ct);

            return new CategoryPagedResult(
                pageIndex: pageIndex,
                pageSize: pageSize,
                totalItems: totalItems,
                items: items.Select(x => x.ToResult()).ToList()
            );
        }
    }
}
