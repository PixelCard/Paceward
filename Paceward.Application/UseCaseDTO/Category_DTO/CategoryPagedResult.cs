namespace UrbanStep.Application.UseCaseDTO.Category_DTO
{
    public sealed record CategoryPagedResult(
            int pageIndex,
            int pageSize,
            int totalItems,
            IReadOnlyList<CategoryOutput> items
    );
}
