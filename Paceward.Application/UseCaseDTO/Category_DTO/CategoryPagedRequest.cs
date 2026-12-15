namespace UrbanStep.Application.UseCaseDTO.Category_DTO
{
    public sealed record CategoryPagedRequest(
            int pageIndex = 1,
            int pageSize = 10,
            string? keyword = null
    );
}
