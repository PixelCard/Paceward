using UrbanStep.Application.UseCaseDTO.Provider_DTO.Delete;
using UrbanStep.Domain.Entity.EProvider;

namespace UrbanStep.Application.Usecase.Provider_UC.Contexts
{
    public sealed class DeleteProviderContext
    {
        public DeleteProviderContext(ProviderDeleteInput input) => Input = input;

        public ProviderDeleteInput Input { get; }
        public Provider? Entity { get; set; }
    }
}
