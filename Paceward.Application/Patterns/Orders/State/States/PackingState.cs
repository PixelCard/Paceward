using UrbanStep.Application.Patterns.Orders.State.Context;
using UrbanStep.Application.Patterns.Orders.State.Abstractions;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Patterns.Orders.State.States
{
    public sealed class PackingState : IOrderState
    {
        public OrderStatus Status => OrderStatus.DangDongGoi;

        public Task<OrderStatus> HandleAsync(OrderAction action, ActorRole role, Order aggregate, CancellationToken ct)
        {
            if (action == OrderAction.ToDelivering && (role is ActorRole.Admin or ActorRole.Staff))
                return Task.FromResult(OrderStatus.DangGiao);

            throw new InvalidOperationException("Chi duoc chuyen sang Dang giao tu Dang dong goi.");
        }
    }
}


