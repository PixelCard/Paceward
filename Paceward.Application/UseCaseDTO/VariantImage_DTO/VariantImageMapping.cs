using Microsoft.AspNetCore.Http;
using UrbanStep.Application.UseCaseDTO.NewFolder;
using UrbanStep.Application.UseCaseDTO.VariantImage;

namespace UrbanStep.Application.UseCaseDTO.VariantImageDTO
{
    public static class VariantImageMapping
    {
        public static Domain.Entity.EVariant.VariantImage ToEntity(this VariantImageInputDTO input, long productId, string finalUrl)
        {
            return Domain.Entity.EVariant.VariantImage.Create(
                productId,
                input.VariantId,
                finalUrl,    
                finalUrl,
                input.SortOrder,
                input.DescriptionImg,
                input.OptionalValueId
            );
        }

        public static VariantImageOutputDTO ToResult(this Domain.Entity.EVariant.VariantImage e)
        {
            return new VariantImageOutputDTO(
                e.Id,
                e.ProductId,
                e.VariantId,
                e.OptionalValueId,
                e.Url,
                e.SortOrder,
                e.DescriptionImg
            );
        }
    }
}
