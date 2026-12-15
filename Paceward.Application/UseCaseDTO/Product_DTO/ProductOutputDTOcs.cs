namespace UrbanStep.Application.UseCaseDTO.Product_DTO
{
    public sealed record ProductOutputDTOcs(
        long ProductID,
        string ProductName,
        string ShortDescription,
        int Status,
        long AccessoriesID,
        long ProviderID,
        bool IsVisibleOnHome,
        bool IsHot,
        bool IsBestSeller,
        int SoldQuantity,
        int TotalStock,
        string RowVersionBase64,
        DateTime CreatedAt
    );

   
}
