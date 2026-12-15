using UrbanStep.Application.Patterns.Observer.Abstractions;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Patterns.Observer.Events
{
    public sealed record OrderStatusChangedEvent(
        int OrderId,
        int CustomerId,
        OrderStatus OldStatus,
        OrderStatus NewStatus,
        DateTime ChangedAt) : IAppEvent;
}

