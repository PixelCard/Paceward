using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO.DeleteOptionalValue_DTO;
using UrbanStep.Domain.Entity.EOptional;

namespace UrbanStep.Application.Usecase.OptionalValue_UC.Contexts
{
    public sealed class DeleteOptionalValueContext
    {
        public DeleteOptionalValueContext(DeleteOptionalValueInput input) => Input = input;

        public DeleteOptionalValueInput Input { get; }
        public OptionalValue? Entity { get; set; }
        public bool Result { get; set; }
    }
}
