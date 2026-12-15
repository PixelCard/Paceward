using UrbanStep.Application.Patterns.Orders.State.Context;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Patterns.Orders.State.Abstractions
{
    public interface IOrderState
    {
        OrderStatus Status { get; }
        Task<OrderStatus> HandleAsync(
            OrderAction action,
            ActorRole actorRole,
            Order aggregate,
            CancellationToken ct);
    }
}


