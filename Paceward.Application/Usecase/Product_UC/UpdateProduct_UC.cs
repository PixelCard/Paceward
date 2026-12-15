using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Product_DTO;
using UrbanStep.Application.UseCaseDTO.Product_DTO.UpdateProduct;
using UrbanStep.Domain.Entity.ECategory;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EProvider;

namespace UrbanStep.Application.Usecase.Product_UC
{
    public sealed class UpdateProduct_UC
    {
        private readonly IRepository<Product, long> _repo;
        private readonly IRepository<Accessories, long> _accessoriesRepo;
        private readonly IRepository<Provider, long> _providerRepo;
        private readonly IUnitOfWorkApplication _uow;
        private readonly IAppLogger<UpdateProduct_UC> _logger;

        public UpdateProduct_UC(
            IRepository<Product, long> repo,
            IRepository<Accessories, long> accessoriesRepo,
            IRepository<Provider, long> providerRepo,
            IUnitOfWorkApplication uow,
            IAppLogger<UpdateProduct_UC> logger)
        {
            _repo = repo;
            _accessoriesRepo = accessoriesRepo;
            _providerRepo = providerRepo;
            _uow = uow;
            _logger = logger;
        }

        public async Task<ProductOutputDTOcs?> HandleAsync(UpdateProductInput input, CancellationToken ct = default)
        {
            using var scope = _logger.BeginScope(new Dictionary<string, object?>
            {
                ["module"] = "Product",
                ["useCase"] = nameof(UpdateProduct_UC),
                ["productId"] = input.ProductID
            });

            _logger.LogInformation("Update product started. ProductId={ProductId}", input.ProductID);

            try
            {
                var entity = await _repo.GetByIdAsync(input.ProductID, ct);

                if (entity is null)
                {
                    _logger.LogWarning(null, "Update product target not found. ProductId={ProductId}", input.ProductID);
                    return null;
                }

                if (string.IsNullOrWhiteSpace(input.RowVersionBase64))
                    throw new InvalidOperationException("Thieu RowVersionBase64");

                byte[] expected;
                try
                {
                    expected = Convert.FromBase64String(input.RowVersionBase64);
                }
                catch (FormatException ex)
                {
                    throw new ArgumentException("RowVersionBase64 khong dung dinh dang Base64.", nameof(input.RowVersionBase64), ex);
                }

                var current = entity.RowVersion ?? Array.Empty<byte>();
                if (!current.SequenceEqual(expected))
                    throw new InvalidOperationException("Du lieu da bi thay doi (RowVersion mismatch).");

                var accessoriesExists = await _accessoriesRepo.AnyAsync(x => x.AccessoriesID == input.AccessoriesID, ct);
                if (!accessoriesExists)
                    throw new ArgumentException("AccessoriesID not found.");

                var providerExists = await _providerRepo.AnyAsync(x => x.ProviderID == input.ProviderID, ct);
                if (!providerExists)
                    throw new ArgumentException("ProviderID not found.");

                if (!Enum.IsDefined(typeof(ProductStatus), input.Status))
                    throw new ArgumentException("Status khong hop le.");

                entity.ApplyUpdate(input);
                _repo.Update(entity);

                await _uow.SaveChangesAsync(ct);
                _logger.LogInformation("Update product succeeded. ProductId={ProductId}", input.ProductID);
                return entity.ToResult();
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(ex, "Update product validation failed. ProductId={ProductId}", input.ProductID);
                throw;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Update product failed unexpectedly. ProductId={ProductId}", input.ProductID);
                throw;
            }
        }
    }
}
