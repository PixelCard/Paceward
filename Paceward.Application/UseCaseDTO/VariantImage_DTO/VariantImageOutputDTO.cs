namespace UrbanStep.Application.UseCaseDTO.VariantImage
{
    public sealed record VariantImageOutputDTO(
         int Id,
         long ProductId,
         int VariantId,
         int? OptionalValueId,
         string Url,
         int SortOrder,
         string DescriptionImg);


}
