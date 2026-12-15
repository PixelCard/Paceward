using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Question_DTO;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EQuestion;

namespace UrbanStep.Application.Usecase.Question_UC
{
    public sealed class GetProductQuestions_UC
    {
        private readonly IRepository<ProductQuestionThread, long> _threadRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly IRepository<Product, long> _productRepo;
        private readonly ICurrentUser _currentUser;

        public GetProductQuestions_UC(
            IRepository<ProductQuestionThread, long> threadRepo,
            IRepository<Customer, int> customerRepo,
            IRepository<Product, long> productRepo,
            ICurrentUser currentUser)
        {
            _threadRepo = threadRepo;
            _customerRepo = customerRepo;
            _productRepo = productRepo;
            _currentUser = currentUser;
        }

        public Task<ProductQuestionThreadDTO?> HandleAsync(long productId, CancellationToken ct = default)
        {
            var customer = _customerRepo.Query(asNoTracking: true)
                .FirstOrDefault(x => x.IDAccount == _currentUser.UserId);

            if (customer is null)
                return Task.FromResult<ProductQuestionThreadDTO?>(null);

            var product = _productRepo.Query(asNoTracking: true)
                .FirstOrDefault(x => x.ProductID == productId);

            if (product is null)
                return Task.FromResult<ProductQuestionThreadDTO?>(null);

            var thread = _threadRepo.Query(asNoTracking: true)
                .Include(x => x.Messages)
                .FirstOrDefault(x => x.ProductId == productId && x.CustomerId == customer.CustomerID && x.Status);

            return Task.FromResult(thread is null
                ? null
                : ProductQuestionMapper.ToThreadDto(thread, product.ProductName, customer.Name));
        }
    }
}
