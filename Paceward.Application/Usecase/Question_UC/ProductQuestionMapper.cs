using UrbanStep.Application.UseCaseDTO.Question_DTO;
using UrbanStep.Domain.Entity.EQuestion;

namespace UrbanStep.Application.Usecase.Question_UC
{
    internal static class ProductQuestionMapper
    {
        public static ProductQuestionThreadDTO ToThreadDto(
            ProductQuestionThread thread,
            string productName,
            string customerName)
        {
            var orderedMessages = thread.Messages
                .Where(x => x.Status)
                .OrderBy(x => x.CreatedAtUtc)
                .Select(x => new ProductQuestionMessageDTO
                {
                    ProductQuestionMessageId = x.ProductQuestionMessageId,
                    SenderType = x.SenderType,
                    Content = x.Content,
                    CreatedAtUtc = x.CreatedAtUtc
                })
                .ToList();

            return new ProductQuestionThreadDTO
            {
                ProductQuestionThreadId = thread.ProductQuestionThreadId,
                ProductId = thread.ProductId,
                ProductName = productName,
                CustomerId = thread.CustomerId,
                CustomerName = customerName,
                CreatedAtUtc = thread.CreatedAtUtc,
                LastMessageAtUtc = thread.LastMessageAtUtc,
                HasAdminReply = orderedMessages.Any(x => x.SenderType == ProductQuestionSenderType.Admin),
                Messages = orderedMessages
            };
        }
    }
}
