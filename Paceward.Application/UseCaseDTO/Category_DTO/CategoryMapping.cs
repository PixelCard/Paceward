using UrbanStep.Application.UseCaseDTO.Category_DTO;
using UrbanStep.Domain.Entity.ECategory;

namespace UrbanStep.Application.UseCaseDTO.Category_DTO
{
    public static class CategoryMapping
    {
        public static Accessories ToEntity(this CategoryInput input)
            => Accessories.create(input.name);

        public static CategoryOutput ToResult(this Accessories input)
            => new CategoryOutput(input.AccessoriesID, input.Name);
    }
}
