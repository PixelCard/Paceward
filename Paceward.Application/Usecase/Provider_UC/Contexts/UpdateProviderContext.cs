using UrbanStep.Application.UseCaseDTO.Provider_DTO.Update;
using UrbanStep.Domain.Entity.EProvider;

namespace UrbanStep.Application.Usecase.Provider_UC.Contexts
{
    public sealed class UpdateProviderContext
    {
        public UpdateProviderContext(long providerId, ProviderUpdateInput input)
        {
            ProviderId = providerId;
            Input = input;
        }

        public long ProviderId { get; }
        public ProviderUpdateInput Input { get; }
        public string ProviderName { get; set; } = string.Empty;
        public Provider? Entity { get; set; }
    }
}
