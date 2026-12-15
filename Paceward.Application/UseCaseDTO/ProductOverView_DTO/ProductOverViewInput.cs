using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.UseCaseDTO.ProductOverView_DTO
{
    public sealed record ProductOverViewInput(
        long ProductId,
        string TextContent
        );
}
