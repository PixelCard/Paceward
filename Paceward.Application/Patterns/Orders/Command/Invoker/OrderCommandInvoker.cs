using UrbanStep.Application.Common.User;
using UrbanStep.Application.Patterns.Orders.Command.Interface;

namespace UrbanStep.Application.Patterns.Orders.Command.Invoker
{
    public sealed class OrderCommandInvoker
    {
        private readonly ICommandHistory _history;
        private readonly ICurrentUser _currentUser;
        private readonly IOrderCommandContext _context;

        public OrderCommandInvoker(
            ICommandHistory history,
            ICurrentUser currentUser,
            IOrderCommandContext context)
        {
            _history = history;
            _currentUser = currentUser;
            _context = context;
        }

        public async Task ExecuteAsync(int orderId, IOrderCommand command, CancellationToken ct = default)
        {
            ArgumentNullException.ThrowIfNull(command);

            if (command.OrderId != orderId)
            {
                throw new ArgumentException(
                    $"Route orderId '{orderId}' does not match command orderId '{command.OrderId}'.",
                    nameof(orderId));
            }

            await command.ExecuteAsync(_context, ct);
            if (command is IUndoableOrderCommand undoableCommand)
            {
                _history.Push(BuildHistoryKey(command.OrderId), undoableCommand);
            }
        }

        public async Task UndoAsync(int orderId, CancellationToken ct = default)
        {
            var key = BuildHistoryKey(orderId);

            if (!_history.TryPop(key, out var command) || command is null)
            {
                throw new InvalidOperationException("No command to undo for this order.");
            }

            await command.UndoAsync(_context, ct);
        }

        private string BuildHistoryKey(int orderId)
            => $"user:{_currentUser.UserId}:order:{orderId}";
    }
}


