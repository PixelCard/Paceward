using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCase.Order_UC;
using UrbanStep.Application.Usecase.Order_UC;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Patterns.Orders.Command.Interface
{
    public interface IOrderCommandContext
    {
        IRepository<Order, int> OrderRepository { get; }
        UpdateOrderStatus_UC UpdateOrderStatusUc { get; }
        CancelOrderUC CancelOrderUc { get; }
    }
}


