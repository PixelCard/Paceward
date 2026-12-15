using UrbanStep.Application.Patterns.Orders.State.Context;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Patterns.Orders.Facade
{
    public interface IAdminOrderFacade
    {
        Task UpdateStatusAsync(int orderId, OrderStatus newStatus, string? note, ActorRole actorRole, CancellationToken ct = default);
        Task StartDeliveryAsync(int orderId, string? note, ActorRole actorRole, CancellationToken ct = default);
        Task CompleteDeliveryAsync(int orderId, string? note, ActorRole actorRole, CancellationToken ct = default);
        Task CancelAsync(int orderId, string reason, ActorRole actorRole, CancellationToken ct = default);
        Task UndoAsync(int orderId, CancellationToken ct = default);
    }
}
