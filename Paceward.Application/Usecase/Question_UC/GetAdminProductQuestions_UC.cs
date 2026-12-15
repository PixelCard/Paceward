using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Question_DTO;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EQuestion;

namespace UrbanStep.Application.Usecase.Question_UC
{
    public sealed class GetAdminProductQuestions_UC
    {
        private readonly IRepository<ProductQuestionThread, long> _threadRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly IRepository<Product, long> _productRepo;

        public GetAdminProductQuestions_UC(
            IRepository<ProductQuestionThread, long> threadRepo,
            IRepository<Customer, int> customerRepo,
            IRepository<Product, long> productRepo)
        {
            _threadRepo = threadRepo;
            _customerRepo = customerRepo;
            _productRepo = productRepo;
        }

        public Task<List<ProductQuestionThreadDTO>> HandleAsync(bool? answered, CancellationToken ct = default)
        {
            var threads = _threadRepo.Query(asNoTracking: true)
                .Include(x => x.Messages)
                .Where(x => x.Status)
                .OrderByDescending(x => x.LastMessageAtUtc)
                .ToList();

            if (threads.Count == 0)
                return Task.FromResult(new List<ProductQuestionThreadDTO>());

            var customerMap = _customerRepo.Query(asNoTracking: true)
                .Where(x => threads.Select(t => t.CustomerId).Contains(x.CustomerID))
                .ToDictionary(x => x.CustomerID, x => x.Name);

            var productMap = _productRepo.Query(asNoTracking: true)
                .Where(x => threads.Select(t => t.ProductId).Contains(x.ProductID))
                .ToDictionary(x => x.ProductID, x => x.ProductName);

            var result = threads
                .Select(x => ProductQuestionMapper.ToThreadDto(
                    x,
                    productMap.TryGetValue(x.ProductId, out var productName) ? productName : $"SP #{x.ProductId}",
                    customerMap.TryGetValue(x.CustomerId, out var customerName) ? customerName : $"Khach #{x.CustomerId}"))
                .Where(x => !answered.HasValue || x.HasAdminReply == answered.Value)
                .ToList();

            return Task.FromResult(result);
        }
    }
}
