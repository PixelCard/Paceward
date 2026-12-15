using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO.DeleteDTO_ProductVariant;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.Usecase.ProductVariant_UC
{
    public sealed class DeleteProductVariant_UC
    {
        private readonly IRepository<ProductVariant, int> _repo;
        private readonly IUnitOfWorkApplication _uow;

        public DeleteProductVariant_UC(IRepository<ProductVariant, int> repo, IUnitOfWorkApplication uow)
        {
            _repo = repo;
            _uow = uow;
        }

        public async Task HandleAsync(ProductVariantDelete_DTO input, CancellationToken ct = default)
        {
            if (input.Id <= 0) throw new ArgumentException("Id không hợp lệ.");

            var entity = await _repo.GetByIdAsync(input.Id, ct);
            if (entity is null) throw new KeyNotFoundException($"Variant id={input.Id} không tồn tại.");

            try
            {
                _repo.Remove(entity);
                await _uow.SaveChangesAsync(ct);
            }
            catch (DbUpdateException ex)
            {
                throw new InvalidOperationException(
                    $"Không thể xóa biến thể id={input.Id} vì đã phát sinh giỏ hàng hoặc đơn hàng liên quan.",
                    ex);
            }
        }
    }
}
