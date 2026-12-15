using UrbanStep.Domain.Entity.EQuestion;

namespace UrbanStep.Application.UseCaseDTO.Question_DTO
{
    public sealed class CreateProductQuestionRequestDTO
    {
        public long ProductId { get; set; }
        public string Content { get; set; } = string.Empty;
    }

    public sealed class AnswerProductQuestionRequestDTO
    {
        public string Content { get; set; } = string.Empty;
    }

    public sealed class ProductQuestionMessageDTO
    {
        public long ProductQuestionMessageId { get; set; }
        public ProductQuestionSenderType SenderType { get; set; }
        public string Content { get; set; } = string.Empty;
        public DateTime CreatedAtUtc { get; set; }
    }

    public sealed class ProductQuestionThreadDTO
    {
        public long ProductQuestionThreadId { get; set; }
        public long ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public int CustomerId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public DateTime CreatedAtUtc { get; set; }
        public DateTime LastMessageAtUtc { get; set; }
        public bool HasAdminReply { get; set; }
        public List<ProductQuestionMessageDTO> Messages { get; set; } = new();
    }
}
