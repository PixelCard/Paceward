using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO.UpdateOptionalValue_DTO;
using UrbanStep.Domain.Entity.EOptional;

namespace UrbanStep.Application.Usecase.OptionalValue_UC.Contexts
{
    public sealed class UpdateOptionalValueContext
    {
        public UpdateOptionalValueContext(UpdateOptionalValueInput input) => Input = input;

        public UpdateOptionalValueInput Input { get; }
        public string Value { get; set; } = string.Empty;
        public OptionalValue? Entity { get; set; }
    }
}
