namespace UrbanStep.Application.Patterns.Orders.Command.Interface
{
    public interface IOrderCommand
    {
        int OrderId { get; }
        Task ExecuteAsync(IOrderCommandContext context, CancellationToken ct = default);
    }

    public interface IUndoableOrderCommand : IOrderCommand
    {
        Task UndoAsync(IOrderCommandContext context, CancellationToken ct = default);
    }
}


