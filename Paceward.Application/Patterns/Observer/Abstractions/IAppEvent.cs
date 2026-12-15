namespace UrbanStep.Application.Patterns.Observer.Abstractions
{
    /// <summary>
    /// Marker interface cho event noi bo application.
    /// </summary>
    /// <remarks>
    /// Muc dich:
    /// - Rang buoc generic cho dispatcher/handler (where TEvent : IAppEvent).
    /// - Khong them member de tranh ep moi event cung mot shape payload.
    ///
    /// Event hien co:
    /// - OrderStatusChangedEvent
    /// - ProductRestockedEvent
    ///
    /// Neu can metadata dung chung (tracing/retry), co the:
    /// - Tao AppEventBase (vi du: EventId, OccurredAtUtc), hoac
    /// - Bo sung property vao IAppEvent.
    /// </remarks>
    public interface IAppEvent
    {
    }
}

