using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Question_DTO;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EQuestion;

namespace UrbanStep.Application.Usecase.Question_UC
{
    public sealed class CreateProductQuestion_UC
    {
        private readonly IRepository<ProductQuestionThread, long> _threadRepo;
        private readonly IRepository<ProductQuestionMessage, long> _messageRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly IRepository<Product, long> _productRepo;
        private readonly ICurrentUser _currentUser;
        private readonly IUnitOfWorkApplication _uow;

        public CreateProductQuestion_UC(
            IRepository<ProductQuestionThread, long> threadRepo,
            IRepository<ProductQuestionMessage, long> messageRepo,
            IRepository<Customer, int> customerRepo,
            IRepository<Product, long> productRepo,
            ICurrentUser currentUser,
            IUnitOfWorkApplication uow)
        {
            _threadRepo = threadRepo;
            _messageRepo = messageRepo;
            _customerRepo = customerRepo;
            _productRepo = productRepo;
            _currentUser = currentUser;
            _uow = uow;
        }

        public async Task<ProductQuestionThreadDTO> HandleAsync(CreateProductQuestionRequestDTO request, CancellationToken ct = default)
        {
            var content = (request.Content ?? string.Empty).Trim();
            if (string.IsNullOrWhiteSpace(content))
                throw new ArgumentException("Vui long nhap noi dung tin nhan.");

            var product = await _productRepo.GetByIdAsync(request.ProductId, ct);
            if (product is null || product.Status != ProductStatus.Active || product.IsDeleted)
                throw new KeyNotFoundException("Khong tim thay san pham.");

            var customer = _customerRepo.Query(asNoTracking: false)
                .FirstOrDefault(x => x.IDAccount == _currentUser.UserId)
                ?? throw new KeyNotFoundException("Khong tim thay thong tin khach hang.");

            var thread = _threadRepo.Query(asNoTracking: false)
                .Include(x => x.Messages)
                .FirstOrDefault(x => x.ProductId == request.ProductId && x.CustomerId == customer.CustomerID && x.Status);

            var nowUtc = DateTime.UtcNow;
            if (thread is null)
            {
                thread = new ProductQuestionThread
                {
                    ProductId = request.ProductId,
                    CustomerId = customer.CustomerID,
                    CreatedAtUtc = nowUtc,
                    LastMessageAtUtc = nowUtc,
                    Status = true
                };

                await _threadRepo.AddAsync(thread, ct);
                await _uow.SaveChangesAsync(ct);
            }

            await _messageRepo.AddAsync(new ProductQuestionMessage
            {
                ProductQuestionThreadId = thread.ProductQuestionThreadId,
                SenderType = ProductQuestionSenderType.Customer,
                Content = content,
                CreatedAtUtc = nowUtc,
                Status = true
            }, ct);

            thread.LastMessageAtUtc = nowUtc;
            _threadRepo.Update(thread);
            await _uow.SaveChangesAsync(ct);

            var refreshedThread = _threadRepo.Query(asNoTracking: true)
                .Include(x => x.Messages)
                .First(x => x.ProductQuestionThreadId == thread.ProductQuestionThreadId);

            return ProductQuestionMapper.ToThreadDto(refreshedThread, product.ProductName, customer.Name);
        }
    }
}
