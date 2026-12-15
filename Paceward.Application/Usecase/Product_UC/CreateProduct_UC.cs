using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Product_DTO;
using UrbanStep.Domain.Entity.ECategory;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EProvider;

namespace UrbanStep.Application.Usecase.Product_UC
{
    public sealed class CreateProduct_UC
    {
        private readonly IRepository<Product, long> _repo;
        private readonly IRepository<Accessories, long> _accessoriesRepo;
        private readonly IRepository<Provider, long> _providerRepo;
        private readonly IUnitOfWorkApplication _uow;
        private readonly IAppLogger<CreateProduct_UC> _logger;

        public CreateProduct_UC(
            IRepository<Product, long> repo,
            IRepository<Accessories, long> accessoriesRepo,
            IRepository<Provider, long> providerRepo,
            IUnitOfWorkApplication uow,
            IAppLogger<CreateProduct_UC> logger)
        {
            _repo = repo;
            _accessoriesRepo = accessoriesRepo;
            _providerRepo = providerRepo;
            _uow = uow;
            _logger = logger;
        }

        public async Task<ProductOutputDTOcs> HandleAsync(ProductDTOInput input, CancellationToken ct = default)
        {
            using var scope = _logger.BeginScope(new Dictionary<string, object?>
            {
                ["module"] = "Product",
                ["useCase"] = nameof(CreateProduct_UC),
                ["accessoriesId"] = input.AccessoriesID
            });

            _logger.LogInformation("Create product started.");

            try
            {
                var accessoriesExists = await _accessoriesRepo.AnyAsync(x => x.AccessoriesID == input.AccessoriesID, ct);
                if (!accessoriesExists)
                    throw new ArgumentException("AccessoriesID not found.");

                var providerExists = await _providerRepo.AnyAsync(x => x.ProviderID == input.ProviderID, ct);
                if (!providerExists)
                    throw new ArgumentException("ProviderID not found.");

                var entity = input.ToEnity();
                await _repo.AddAsync(entity, ct);
                await _uow.SaveChangesAsync(ct);

                _logger.LogInformation("Create product succeeded. ProductId={ProductId}", entity.ProductID);
                return entity.ToResult();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Create product failed unexpectedly.");
                throw;
            }
        }
    }
}
