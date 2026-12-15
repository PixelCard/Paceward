using UrbanStep.Domain.Entity.EOptional;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Domain.Entity.EVariant
{
    public class VariantImage
    {
        public int Id { get; set; } // id cua VariantImage
        public long ProductId { get; set; }
        public int VariantId { get; set; }
        public int? OptionalValueId { get; set; }

        // Luu duong dan tuong doi, vd: /uploads/variants/12/xxx.jpg
        public string Path { get; set; } = string.Empty;

        public string Url { get; set; }
        public int SortOrder { get; set; }
        public string DescriptionImg { get; set; }

        public ProductVariant Variant { get; set; }
        public OptionalValue? OptionalValue { get; set; }

        public static VariantImage Create(
            long productId,
            int variantId,
            string path,
            string url,
            int sortOrder,
            string descriptionImg,
            int? optionalValueId = null)
        {
            return new VariantImage
            {
                ProductId = productId,
                VariantId = variantId,
                OptionalValueId = optionalValueId,
                Path = path,
                Url = url,
                SortOrder = sortOrder,
                DescriptionImg = descriptionImg
            };
        }
    }
}
