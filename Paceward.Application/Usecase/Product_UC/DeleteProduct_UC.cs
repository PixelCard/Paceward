using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Product_DTO.DeleteProduct;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.Usecase.Product_UC
{
    public sealed class DeleteProduct_UC
    {
        private readonly IRepository<Product, long> _repo;
        private readonly IUnitOfWorkApplication _uow;
        private readonly IAppLogger<DeleteProduct_UC> _logger;

        public DeleteProduct_UC(
            IRepository<Product, long> repo,
            IUnitOfWorkApplication uow,
            IAppLogger<DeleteProduct_UC> logger)
        {
            _repo = repo;
            _uow = uow;
            _logger = logger;
        }

        public async Task<bool> HandleAsync(DeleteProductInput input, CancellationToken ct = default)
        {
            using var scope = _logger.BeginScope(new Dictionary<string, object?>
            {
                ["module"] = "Product",
                ["useCase"] = nameof(DeleteProduct_UC),
                ["productId"] = input.ProductID
            });

            _logger.LogInformation("Soft delete product started. ProductId={ProductId}", input.ProductID);

            try
            {
                var entity = await _repo.GetByIdAsync(input.ProductID, ct);
                if (entity is null)
                {
                    _logger.LogWarning(null, "Soft delete product target not found. ProductId={ProductId}", input.ProductID);
                    return false;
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

                entity.Status = ProductStatus.Inactive;
                _repo.Update(entity);
                await _uow.SaveChangesAsync(ct);

                _logger.LogInformation("Soft delete product succeeded. ProductId={ProductId}", input.ProductID);
                return true;
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(ex, "Soft delete product validation failed. ProductId={ProductId}", input.ProductID);
                throw;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Soft delete product failed unexpectedly. ProductId={ProductId}", input.ProductID);
                throw;
            }
        }
    }
}
