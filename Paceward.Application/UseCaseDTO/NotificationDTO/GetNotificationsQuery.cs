namespace UrbanStep.Application.UseCaseDTO.NotificationDTO
{
    public sealed class GetNotificationsQuery
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 20;
    }
}
