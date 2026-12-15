using UrbanStep.Application.Patterns.Observer.Abstractions;

namespace UrbanStep.Application.Patterns.Observer.Events
{
    public sealed record ProductRestockedEvent(
        long ProductId,
        int VariantId,
        int OldQty,
        int NewQty,
        DateTime ChangedAt) : IAppEvent;
}

