using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Patterns.ProductVariants.ChainOfResponsibility.Abstractions;
using UrbanStep.Application.Patterns.ProductVariants.Validation;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Application.Patterns.ProductVariants.ChainOfResponsibility.Chains
{
    public sealed class CreateProductVariantValidationChain : ICreateProductVariantValidationChain
    {
        private readonly IRepository<Product, long> _productRepo;
        private readonly IRepository<ProductVariant, int> _variantRepo;

        public CreateProductVariantValidationChain(
            IRepository<Product, long> productRepo,
            IRepository<ProductVariant, int> variantRepo)
        {
            _productRepo = productRepo;
            _variantRepo = variantRepo;
        }

        public async Task ValidateAsync(CreateProductVariantValidationContext context, CancellationToken ct = default)
        {
            // Luồng create gọn:
            // 1) Validate input cơ bản
            // 2) Normalize dữ liệu
            // 3) Kiểm tra product tồn tại
            // 4) Kiểm tra SKU unique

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

            var productExists = await _productRepo.AnyAsync(p => p.ProductID == context.Input.ProductId, ct);
            if (!productExists)
                throw new KeyNotFoundException($"Không tìm thấy sản phẩm có ProductId={context.Input.ProductId}.");

            var skuExists = await _variantRepo.AnyAsync(
                v => v.ProductId == context.Input.ProductId && v.SKU == context.NormalizedSku,
                ct);

            if (skuExists)
                throw new InvalidOperationException("SKU đã tồn tại trong sản phẩm này.");
        }
    }
}
