using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO;
using UrbanStep.Domain.Entity.EOptional;

namespace UrbanStep.Application.Usecase.OptionalValue_UC.Contexts
{
    public sealed class CreateOptionalValueContext
    {
        public CreateOptionalValueContext(OptionalValueInput input) => Input = input;

        public OptionalValueInput Input { get; }
        public string Value { get; set; } = string.Empty;
        public OptionalValue? Entity { get; set; }
    }
}
