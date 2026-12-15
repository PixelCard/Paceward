namespace UrbanStep.Domain.Entity.EQuestion
{
    public enum ProductQuestionSenderType
    {
        Customer = 1,
        Admin = 2
    }

    public class ProductQuestionMessage
    {
        public long ProductQuestionMessageId { get; set; }
        public long ProductQuestionThreadId { get; set; }
        public ProductQuestionSenderType SenderType { get; set; }
        public string Content { get; set; } = string.Empty;
        public DateTime CreatedAtUtc { get; set; }
        public bool Status { get; set; } = true;

        public ProductQuestionThread? Thread { get; set; }
    }
}
