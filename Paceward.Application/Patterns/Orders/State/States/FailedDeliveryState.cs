using UrbanStep.Application.Patterns.Orders.State.Context;
using UrbanStep.Application.Patterns.Orders.State.Abstractions;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Patterns.Orders.State.States
{
    public sealed class FailedDeliveryState : IOrderState
    {
        public OrderStatus Status => OrderStatus.GiaoThatBai;

        public Task<OrderStatus> HandleAsync(OrderAction action, ActorRole role, Order order, CancellationToken ct = default)
            => throw new InvalidOperationException("Don giao that bai, khong duoc doi trang thai.");
    }
}
