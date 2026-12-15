namespace UrbanStep.Application.UseCaseDTO.VariantImage.UpdateVariantImage
{
    public sealed record UpdateVariantImageInput(
          int VariantId,
         int? OptionalValueId,
         string Url,
         int SortOrder,
         string DescriptionImg
        );
}
