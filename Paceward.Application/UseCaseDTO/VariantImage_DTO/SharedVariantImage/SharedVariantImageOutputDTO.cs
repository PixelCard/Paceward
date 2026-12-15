using System.Collections.Generic;
using UrbanStep.Application.UseCaseDTO.VariantImage;

namespace UrbanStep.Application.UseCaseDTO.VariantImage.SharedVariantImage
{
    public sealed record SharedVariantImageCreateOutputDTO(
        int CreatedCount,
        int SkippedCount,
        IReadOnlyList<VariantImageOutputDTO> Items
    );

    public sealed record SharedVariantImageDeleteOutputDTO(
        int DeletedCount
    );
}
