namespace UrbanStep.Application.Patterns.Observer.Abstractions
{
    public interface IAppEventDispatcher
    {
        Task PublishAsync<TEvent>(TEvent appEvent, CancellationToken ct = default)
            where TEvent : IAppEvent;
    }
}

