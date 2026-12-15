using UrbanStep.Application.Patterns.Orders.Command.Invoker;
using UrbanStep.Application.Patterns.Orders.State.Context;
using UrbanStep.Application.Usecase.Order_UC.CommandPattern;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Patterns.Orders.Facade
{
    public sealed class AdminOrderFacade : IAdminOrderFacade
    {
        private readonly OrderCommandInvoker _commandInvoker;

        public AdminOrderFacade(OrderCommandInvoker commandInvoker)
        {
            _commandInvoker = commandInvoker;
        }

        public Task UpdateStatusAsync(
            int orderId,
            OrderStatus newStatus,
            string? note,
            ActorRole actorRole,
            CancellationToken ct = default)
        {
            var command = new UpdateOrderStatusCommand(orderId, newStatus, note, actorRole);
            return _commandInvoker.ExecuteAsync(orderId, command, ct);
        }

        public Task StartDeliveryAsync(
            int orderId,
            string? note,
            ActorRole actorRole,
            CancellationToken ct = default)
            => UpdateStatusAsync(orderId, OrderStatus.DangGiao, note, actorRole, ct);

        public Task CompleteDeliveryAsync(
            int orderId,
            string? note,
            ActorRole actorRole,
            CancellationToken ct = default)
            => UpdateStatusAsync(orderId, OrderStatus.DaGiaoThanhCong, note, actorRole, ct);

        public Task CancelAsync(
            int orderId,
            string reason,
            ActorRole actorRole,
            CancellationToken ct = default)
        {
            var command = new CancelOrderCommand(orderId, reason, actorRole);
            return _commandInvoker.ExecuteAsync(orderId, command, ct);
        }

        public Task UndoAsync(int orderId, CancellationToken ct = default)
            => _commandInvoker.UndoAsync(orderId, ct);
    }
}
