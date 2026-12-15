using UrbanStep.Application.Patterns.Orders.State.Context;
using UrbanStep.Application.Patterns.Orders.State.Abstractions;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Patterns.Orders.State.States
{
    public sealed class DeliveredState : IOrderState
    {
        public OrderStatus Status => OrderStatus.DaGiaoThanhCong;

        public Task<OrderStatus> HandleAsync(OrderAction action, ActorRole role, Order order, CancellationToken ct = default)
              => throw new InvalidOperationException("Don da giao thanh cong, khong duoc doi trang thai.");
    }
}


