using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.UseCaseDTO.ProductOverView_DTO.UpdateDTO
{
    public sealed record ProductOverviewUpdate_Input(
        int ProductOverviewId,
        string? TextContent
    );
}
