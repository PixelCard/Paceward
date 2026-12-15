namespace UrbanStep.Application.UseCaseDTO.VariantOptionValue_DTO.UpdateVariantOptionalValue
{
    public sealed record UpdateVariantOptionValueById_Input(
        int VariantId,
        int OptionalValueId,
        int NewVariantId);
}
