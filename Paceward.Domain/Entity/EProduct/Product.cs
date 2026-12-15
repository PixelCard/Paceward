using UrbanStep.Domain.Entity.ECategory;
using UrbanStep.Domain.Entity.EProvider;

namespace UrbanStep.Domain.Entity.EProduct
{
    public enum ProductStatus
    {
        Inactive = 0,
        Active = 1
    }
    public class Product
    {
            // EF cần ctor không tham số: dùng protected để tránh CS0122 khi map ở project khác
            protected Product() { }

            public long ProductID { get; set; }

            public string ProductName { get; set; }
            public string ShortDescription { get; set; } = null!;
            public ProductStatus Status { get; set; } = ProductStatus.Active;
            public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
            public bool IsVisibleOnHome { get; set; } = true;
            public bool IsHot { get; set; }
            public bool IsBestSeller { get; set; }
            public int SoldQuantity { get; set; }

            // Soft delete + concurrency
            public bool IsDeleted { get; set; }
            public byte[] RowVersion { get; set; } = Array.Empty<byte>();

            // FKs
            public long AccessoriesID { get; set; }       // (nếu là Category thì rename: CategoryID)
            public long ProviderID { get; set; }          // Brand/Vendor

            // Navigations
            public Accessories Accessories { get; set; } = null!;
            public Provider Provider { get; set; } = null!; //1-1

                                                            

            //cập nhật 1 product sẽ có 1 product overview  để mô tả sản phẩm từng dòng
            public ProductOverview? ProductOverviews { get; set; }



            public ICollection<ProductVariant> ProductVariants { get; set; } = new List<ProductVariant>();   // 1-n

            // Factory để giữ bất biến
            public static Product Create(
                long accessoriesId,
                long providerId,
                string productName,
                string shortDescription,
                ProductStatus status = ProductStatus.Active,
                bool isVisibleOnHome = true,
                bool isHot = false,
                bool isBestSeller = false)
                => new Product
                {
                    AccessoriesID = accessoriesId,
                    ProviderID = providerId,
                    ProductName = productName,
                    ShortDescription = shortDescription,
                    Status = status,
                    IsVisibleOnHome = isVisibleOnHome,
                    IsHot = isHot,
                    IsBestSeller = isBestSeller,
                    SoldQuantity = 0,
                    IsDeleted = false,
                    CreatedAt = DateTime.UtcNow
                };
    }
}
