using Microsoft.Extensions.DependencyInjection;
using UrbanStep.Application.Patterns.Observer.Abstractions;

namespace UrbanStep.Infrastructure.Patterns.Observer
{
    public sealed class AppEventDispatcher : IAppEventDispatcher
    {
        private readonly IServiceProvider _serviceProvider;

        public AppEventDispatcher(IServiceProvider serviceProvider)
        {
            _serviceProvider = serviceProvider;
        }

        public async Task PublishAsync<TEvent>(TEvent appEvent, CancellationToken ct = default)
            where TEvent : IAppEvent
        {
            var handlers = _serviceProvider.GetServices<IAppEventHandler<TEvent>>();

            foreach (var handler in handlers)
            {
                await handler.HandleAsync(appEvent, ct);
            }
        }
    }
}

