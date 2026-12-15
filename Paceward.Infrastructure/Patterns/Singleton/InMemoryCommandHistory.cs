using System.Collections.Concurrent;
using UrbanStep.Application.Patterns.Orders.Command.Interface;

namespace UrbanStep.Infrastructure.Patterns.Singleton
{
    public sealed class InMemoryCommandHistory : ICommandHistory
    {
        private readonly ConcurrentDictionary<string, ConcurrentStack<IUndoableOrderCommand>> _history = new();

        public void Push(string historyKey, IUndoableOrderCommand command)
        {
            ArgumentException.ThrowIfNullOrWhiteSpace(historyKey);
            ArgumentNullException.ThrowIfNull(command);

            var stack = _history.GetOrAdd(historyKey, _ => new ConcurrentStack<IUndoableOrderCommand>());
            stack.Push(command);
        }

        public bool TryPop(string historyKey, out IUndoableOrderCommand? command)
        {
            command = null;

            if (string.IsNullOrWhiteSpace(historyKey))
            {
                return false;
            }

            if (!_history.TryGetValue(historyKey, out var stack))
            {
                return false;
            }

            var popped = stack.TryPop(out var value);
            command = value;

            if (stack.IsEmpty)
            {
                _history.TryRemove(historyKey, out _);
            }

            return popped;
        }
    }
}



