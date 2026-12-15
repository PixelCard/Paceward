using UrbanStep.Application.UseCaseDTO.Category_DTO;
using UrbanStep.Domain.Entity.ECategory;

namespace UrbanStep.Application.Usecase.Category_UC.Contexts
{
    public sealed class CreateCategoryContext
    {
        public CreateCategoryContext(CategoryInput input) => Input = input;

        public CategoryInput Input { get; }
        public string CategoryName { get; set; } = string.Empty;
        public Accessories? Entity { get; set; }
    }
}
