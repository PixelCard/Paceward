using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using UrbanStep.Application.Patterns.Orders.State.Context;
using UrbanStep.Application.Patterns.Orders.State.Abstractions;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Patterns.Orders.State.States
{
    public sealed class ConfirmingState : IOrderState
    {
        public OrderStatus Status => OrderStatus.ChoXacNhan;

        public Task<OrderStatus> HandleAsync(OrderAction action, ActorRole role, Order order, CancellationToken ct = default)
        {
            return action switch
            {
                OrderAction.Confirm when role is ActorRole.Admin or ActorRole.Staff
                    => Task.FromResult(OrderStatus.DangDongGoi),
                OrderAction.Cancel when role is ActorRole.Admin or ActorRole.Staff or ActorRole.Customer
                    => Task.FromResult(OrderStatus.DaHuy),
                _ => throw new InvalidOperationException("Action khong hop le o trang thai Cho xac nhan.")
            };
        }
    }
}


