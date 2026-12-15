using UrbanStep.Application.Patterns.Orders.State.Abstractions;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Patterns.Orders.State.Context
{
    public sealed class OrderStateContext
    {
        private readonly IDictionary<OrderStatus, IOrderState> _states;
        private IOrderState _current;

        public OrderStateContext(
            OrderStatus currentStatus,
            IEnumerable<IOrderState> states)
        {
            _states = states.ToDictionary(s => s.Status);
            _current = _states[currentStatus];
        }

        public Task<OrderStatus> TransitAsync(
            OrderAction action,
            ActorRole role,
            Order aggregate,
            CancellationToken ct = default)
            => _current.HandleAsync(action, role, aggregate, ct);

        public void MoveTo(OrderStatus next) => _current = _states[next];
    }
}


