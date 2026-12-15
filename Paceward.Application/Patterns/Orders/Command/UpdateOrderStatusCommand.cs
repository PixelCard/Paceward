using UrbanStep.Application.Patterns.Orders.Command.Interface;
using UrbanStep.Application.Patterns.Orders.State.Context;
using UrbanStep.Application.UseCaseDTO.OrderDTO.UpdateOrder;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Usecase.Order_UC.CommandPattern
{
    public sealed class UpdateOrderStatusCommand : IOrderCommand
    {
        public UpdateOrderStatusCommand(
            int orderId,
            OrderStatus newStatus,
            string? note,
            ActorRole actorRole)
        {
            OrderId = orderId;
            NewStatus = newStatus;
            Note = note;
            ActorRole = actorRole;
        }

        public int OrderId { get; }
        public OrderStatus NewStatus { get; }
        public string? Note { get; }
        public ActorRole ActorRole { get; }

        public Task ExecuteAsync(IOrderCommandContext context, CancellationToken ct = default)
        {
            return context.UpdateOrderStatusUc.ExecuteAsync(
                new UpdateOrderStatusRequestDTO
                {
                    OrderID = OrderId,
                    NewStatus = NewStatus,
                    Note = Note
                },
                ActorRole,
                ct);
        }
    }
}
