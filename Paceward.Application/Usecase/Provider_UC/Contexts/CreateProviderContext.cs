using UrbanStep.Application.UseCaseDTO.Provider_DTO;
using UrbanStep.Domain.Entity.EProvider;

namespace UrbanStep.Application.Usecase.Provider_UC.Contexts
{
    public sealed class CreateProviderContext
    {
        public CreateProviderContext(ProviderInput input) => Input = input;

        public ProviderInput Input { get; }
        public string ProviderName { get; set; } = string.Empty;
        public Provider? Entity { get; set; }
    }
}
