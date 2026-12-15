using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.Product_DTO.DeleteProduct;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.Usecase.Product_UC
{
    public sealed class PermanentDeleteProduct_UC
    {
        private readonly IRepository<Product, long> _repo;
        private readonly IUnitOfWorkApplication _uow;
        private readonly IAppLogger<PermanentDeleteProduct_UC> _logger;

        public PermanentDeleteProduct_UC(
            IRepository<Product, long> repo,
            IUnitOfWorkApplication uow,
            IAppLogger<PermanentDeleteProduct_UC> logger)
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
                ["useCase"] = nameof(PermanentDeleteProduct_UC),
                ["productId"] = input.ProductID
            });

            _logger.LogInformation("Permanent delete product started. ProductId={ProductId}", input.ProductID);

            try
            {
                var entity = await _repo.GetByIdAsync(input.ProductID, ct);
                if (entity is null)
                {
                    _logger.LogWarning(null, "Permanent delete product target not found. ProductId={ProductId}", input.ProductID);
                    return false;
                }

                if (entity.Status != ProductStatus.Inactive)
                    throw new InvalidOperationException("Only inactive products can be permanently deleted.");

                if (!string.IsNullOrWhiteSpace(input.RowVersionBase64))
                {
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
                        throw new InvalidOperationException("RowVersion mismatch.");
                }

                _repo.Remove(entity);
                await _uow.SaveChangesAsync(ct);

                _logger.LogInformation("Permanent delete product succeeded. ProductId={ProductId}", input.ProductID);
                return true;
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(ex, "Permanent delete product validation failed. ProductId={ProductId}", input.ProductID);
                throw;
            }
            catch (DbUpdateException ex)
            {
                _logger.LogWarning(ex, "Permanent delete product blocked by related data. ProductId={ProductId}", input.ProductID);
                throw new InvalidOperationException(
                    "Cannot permanently delete this product because related data still exists.",
                    ex);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Permanent delete product failed unexpectedly. ProductId={ProductId}", input.ProductID);
                throw;
            }
        }
    }
}
