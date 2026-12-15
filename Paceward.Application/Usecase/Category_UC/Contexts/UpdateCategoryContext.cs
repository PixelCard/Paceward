using UrbanStep.Application.UseCaseDTO.Category_DTO.Update;
using UrbanStep.Domain.Entity.ECategory;

namespace UrbanStep.Application.Usecase.Category_UC.Contexts
{
    public sealed class UpdateCategoryContext
    {
        public UpdateCategoryContext(long categoryId, CategoryUpdateInput input)
        {
            CategoryId = categoryId;
            Input = input;
        }

        public long CategoryId { get; }
        public CategoryUpdateInput Input { get; }
        public string CategoryName { get; set; } = string.Empty;
        public Accessories? Entity { get; set; }
    }
}
