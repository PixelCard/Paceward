namespace UrbanStep.Domain.Entity.ENotification
{
    public enum NotificationSubjectType
    {
        Order = 1,
        Product = 2
    }

    public class Notification
    {
        public long NotificationId { get; set; }
        public int AccountId { get; set; }
        public NotificationSubjectType SubjectType { get; set; }
        public long SubjectId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public bool IsRead { get; set; }
    }
}
