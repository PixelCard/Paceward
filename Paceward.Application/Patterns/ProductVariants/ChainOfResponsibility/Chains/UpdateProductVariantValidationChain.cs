using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Patterns.ProductVariants.ChainOfResponsibility.Abstractions;
using UrbanStep.Application.Patterns.ProductVariants.Validation;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.Patterns.ProductVariants.ChainOfResponsibility.Chains
{
    public sealed class UpdateProductVariantValidationChain : IUpdateProductVariantValidationChain
    {
        private readonly IRepository<Product, long> _productRepo;
        private readonly IRepository<ProductVariant, int> _variantRepo;

        public UpdateProductVariantValidationChain(
            IRepository<Product, long> productRepo,
            IRepository<ProductVariant, int> variantRepo)
        {
            _productRepo = productRepo;
            _variantRepo = variantRepo;
        }

        public async Task ValidateAsync(UpdateProductVariantValidationContext context, CancellationToken ct = default)
        {
            // Luồng update gọn:
            // 1) Validate input cơ bản
            // 2) Normalize dữ liệu
            // 3) Nạp entity hiện tại
            // 4) Kiểm tra product đích tồn tại
            // 5) Kiểm tra SKU unique (trừ chính nó)

            if (context.Input.Id <= 0)
                throw new ArgumentException("Mã biến thể không hợp lệ.");

            if (context.Input.ProductId <= 0)
                throw new ArgumentException("Mã sản phẩm không hợp lệ.");

            if (string.IsNullOrWhiteSpace(context.Input.SKU))
                throw new ArgumentException("SKU là bắt buộc.");

            if (string.IsNullOrWhiteSpace(context.Input.VariantName))
                throw new ArgumentException("Tên biến thể là bắt buộc.");

            if (context.Input.Quantity < 0)
                throw new ArgumentException("Số lượng phải lớn hơn hoặc bằng 0.");

            context.NormalizedSku = context.Input.SKU.Trim();
            context.NormalizedVariantName = context.Input.VariantName.Trim();

            context.Entity = await _variantRepo.GetByIdAsync(context.Input.Id, ct);
            if (context.Entity is null)
                throw new KeyNotFoundException($"Không tìm thấy biến thể có Id={context.Input.Id}.");

            var productExists = await _productRepo.AnyAsync(p => p.ProductID == context.Input.ProductId, ct);
            if (!productExists)
                throw new KeyNotFoundException($"Không tìm thấy sản phẩm có ProductId={context.Input.ProductId}.");

            var skuUsedByOther = await _variantRepo.AnyAsync(
                v => v.ProductId == context.Input.ProductId &&
                     v.SKU == context.NormalizedSku &&
                     v.Id != context.Input.Id,
                ct);

            if (skuUsedByOther)
                throw new InvalidOperationException("SKU đã tồn tại trong sản phẩm này.");
        }
    }
}
