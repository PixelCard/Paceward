using UrbanStep.Domain.Entity.ECategory;

namespace UrbanStep.Application.Usecase.Category_UC.Contexts
{
    public sealed class DeleteCategoryContext
    {
        public DeleteCategoryContext(long categoryId) => CategoryId = categoryId;

        public long CategoryId { get; }
        public Accessories? Entity { get; set; }
    }
}
