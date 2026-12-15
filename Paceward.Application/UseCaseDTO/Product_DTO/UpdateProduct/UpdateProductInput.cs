namespace UrbanStep.Application.UseCaseDTO.Product_DTO.UpdateProduct
{
    public sealed record UpdateProductInput(
            long ProductID,
            string ProductName,
            string ShortDescription,
            int Status,
            long AccessoriesID,
            long ProviderID,
            bool IsVisibleOnHome,
            bool IsHot,
            bool IsBestSeller,
            string RowVersionBase64   // bắt buộc
     );
}
