using UrbanStep.Application.UseCaseDTO.Product_DTO.UpdateProduct;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.UseCaseDTO.Product_DTO
{
    public static class ProductMapping
    {
        public static Product ToEnity(this ProductDTOInput input)
        {
            if (!Enum.IsDefined(typeof(ProductStatus), input.Status))
                throw new ArgumentException("Status khong hop le.");

            return Product.Create(
                input.AccessoriesID,
                input.ProviderID,
                input.ProductName,
                input.ShortDescription,
                (ProductStatus)input.Status,
                input.IsVisibleOnHome,
                input.IsHot,
                input.IsBestSeller
            );
        }
        public static ProductOutputDTOcs ToResult(this Product e)
        {
            return new ProductOutputDTOcs(
            e.ProductID,
            e.ProductName,
            e.ShortDescription,
            (int)e.Status,         
            e.AccessoriesID,
            e.ProviderID,
            e.IsVisibleOnHome,
            e.IsHot,
            e.IsBestSeller,
            e.SoldQuantity,
            e.ProductVariants?.Sum(v => Math.Max(0, v.Quantity)) ?? 0,
            Convert.ToBase64String(e.RowVersion ?? Array.Empty<byte>()),
            e.CreatedAt
            );
        }

        public static void ApplyUpdate(this Product e, UpdateProductInput dto)
        {
            e.ShortDescription = dto.ShortDescription;
            e.ProductName = dto.ProductName;
            e.Status = (ProductStatus)dto.Status;
            e.AccessoriesID = dto.AccessoriesID;
            e.ProviderID = dto.ProviderID;
            e.IsVisibleOnHome = dto.IsVisibleOnHome;
            e.IsHot = dto.IsHot;
            e.IsBestSeller = dto.IsBestSeller;
        }
    }
}
