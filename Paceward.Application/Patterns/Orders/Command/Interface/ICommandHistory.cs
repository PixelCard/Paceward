namespace UrbanStep.Application.Patterns.Orders.Command.Interface
{
    public interface ICommandHistory
    {
        void Push(string historyKey, IUndoableOrderCommand command);
        bool TryPop(string historyKey, out IUndoableOrderCommand? command);
    }
}


