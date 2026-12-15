using UrbanStep.Domain.Entity.ENotification;

namespace UrbanStep.Application.UseCaseDTO.NotificationDTO
{
    public sealed class NotificationItemResponse
    {
        public long NotificationId { get; set; }
        public NotificationSubjectType SubjectType { get; set; }
        public long SubjectId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public bool IsRead { get; set; }
    }
}
