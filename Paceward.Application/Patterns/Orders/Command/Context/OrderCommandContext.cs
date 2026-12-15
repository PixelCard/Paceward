using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCase.Order_UC;
using UrbanStep.Application.Usecase.Order_UC;
using UrbanStep.Domain.Entity.E_Order;
using UrbanStep.Application.Patterns.Orders.Command.Interface;

namespace UrbanStep.Application.Patterns.Orders.Command.Context
{
    public sealed class OrderCommandContext : IOrderCommandContext
    {
        public OrderCommandContext(
            IRepository<Order, int> orderRepository,
            UpdateOrderStatus_UC updateOrderStatusUc,
            CancelOrderUC cancelOrderUc)
        {
            OrderRepository = orderRepository;
            UpdateOrderStatusUc = updateOrderStatusUc;
            CancelOrderUc = cancelOrderUc;
        }

        public IRepository<Order, int> OrderRepository { get; }
        public UpdateOrderStatus_UC UpdateOrderStatusUc { get; }
        public CancelOrderUC CancelOrderUc { get; }
    }
}


