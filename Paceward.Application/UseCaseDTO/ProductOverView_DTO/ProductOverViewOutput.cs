using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.UseCaseDTO.ProductOverView_DTO
{
    public sealed record ProductOverViewOutput(
        int ProductOverviewId,
        long ProductId,
        string TextContent,
        DateTime CreateDate
        );
}