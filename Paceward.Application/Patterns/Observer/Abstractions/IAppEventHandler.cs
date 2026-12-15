namespace UrbanStep.Application.Patterns.Observer.Abstractions
{
    public interface IAppEventHandler<in TEvent> where TEvent : IAppEvent
    {
        Task HandleAsync(TEvent appEvent, CancellationToken ct = default);
    }
}

