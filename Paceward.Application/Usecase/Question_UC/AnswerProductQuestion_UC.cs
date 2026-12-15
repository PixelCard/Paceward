using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Question_DTO;
using UrbanStep.Domain.Entity.EQuestion;

namespace UrbanStep.Application.Usecase.Question_UC
{
    public sealed class AnswerProductQuestion_UC
    {
        private readonly IRepository<ProductQuestionThread, long> _threadRepo;
        private readonly IRepository<ProductQuestionMessage, long> _messageRepo;
        private readonly IUnitOfWorkApplication _uow;

        public AnswerProductQuestion_UC(
            IRepository<ProductQuestionThread, long> threadRepo,
            IRepository<ProductQuestionMessage, long> messageRepo,
            IUnitOfWorkApplication uow)
        {
            _threadRepo = threadRepo;
            _messageRepo = messageRepo;
            _uow = uow;
        }

        public async Task HandleAsync(long productQuestionThreadId, AnswerProductQuestionRequestDTO request, CancellationToken ct = default)
        {
            var content = (request.Content ?? string.Empty).Trim();
            if (string.IsNullOrWhiteSpace(content))
                throw new ArgumentException("Vui long nhap noi dung tin nhan.");

            var thread = await _threadRepo.GetByIdAsync(productQuestionThreadId, ct)
                ?? throw new KeyNotFoundException("Khong tim thay hoi thoai.");

            var nowUtc = DateTime.UtcNow;
            await _messageRepo.AddAsync(new ProductQuestionMessage
            {
                ProductQuestionThreadId = thread.ProductQuestionThreadId,
                SenderType = ProductQuestionSenderType.Admin,
                Content = content,
                CreatedAtUtc = nowUtc,
                Status = true
            }, ct);

            thread.LastMessageAtUtc = nowUtc;
            _threadRepo.Update(thread);
            await _uow.SaveChangesAsync(ct);
        }
    }
}
