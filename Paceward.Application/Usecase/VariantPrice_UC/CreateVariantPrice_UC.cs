using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Usecase.VariantPrice_UC.Validate;
using UrbanStep.Application.UseCaseDTO.VariantPrice_DTO;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantPrice_UC
{
    public sealed class CreateVariantPrice_UC
    {
        private readonly IRepository<VariantPrice, int> _priceRepo;
        private readonly IRepository<ProductVariant, int> _variantRepo;
        private readonly IUnitOfWorkApplication _uow;

        public CreateVariantPrice_UC(
            IRepository<VariantPrice, int> priceRepo,
            IRepository<ProductVariant, int> variantRepo,
            IUnitOfWorkApplication uow)
        {
            _priceRepo = priceRepo;
            _variantRepo = variantRepo;
            _uow = uow;
        }

        public async Task<VariantPriceOutputDTO> HandleAsync(VariantPriceInputDTO input, CancellationToken ct = default)
        {
            // 1. Validate Input (Giá âm, ngày bắt đầu > kết thúc...)
            VariantPriceValidator.Validate(input.Price, input.DiscountPrice, input.ValidFrom, input.ValidTo);

            if (input.VariantId <= 0) throw new ArgumentException("VariantId không hợp lệ.");
            if (input.OptionalValueId.HasValue && input.OptionalValueId.Value <= 0)
                throw new ArgumentException("OptionalValueId không hợp lệ.");
            if (string.IsNullOrWhiteSpace(input.Currency)) throw new ArgumentException("Đơn vị tiền tệ là bắt buộc.");

            // 2. Auto-fill: Tự động tính ngày nếu để trống
            var now = DateTime.UtcNow;
            var finalFrom = input.ValidFrom ?? now;
            var finalTo = input.ValidTo;

            if (finalTo == null)
            {
                finalTo = input.ValidFrom.HasValue ? finalFrom.AddMonths(6) : finalFrom.AddYears(1);
            }

            // 3. Kiểm tra biến thể có tồn tại không
            var variantExists = await _variantRepo.AnyAsync(v => v.Id == input.VariantId, ct);
            if (!variantExists) throw new KeyNotFoundException($"VariantId={input.VariantId} không tồn tại.");

            var currency = input.Currency.Trim().ToUpperInvariant();

            // Kiểm tra xem có giá nào ĐANG CHẠY (Status=1) mà thời gian bị đè lên không
            bool isOverlapping = await _priceRepo.AnyAsync(p =>
                p.VariantId == input.VariantId &&
                p.OptionalValueId == input.OptionalValueId &&
                p.Currency == currency &&
                p.Status == PriceStatus.Active && // Giả sử 1 là Active. Nếu dùng Enum: (int)PriceStatus.Active
                p.ValidFrom < finalTo && // Logic Overlap: Start cũ < End mới
                p.ValidTo > finalFrom    // Logic Overlap: End cũ > Start mới
            , ct);

            if (isOverlapping)
            {
                throw new InvalidOperationException(
                    $"Khoảng thời gian {finalFrom:dd/MM/yyyy HH:mm} - {finalTo:dd/MM/yyyy HH:mm} bị trùng với một mức giá đã có.");
            }

            // 4. Lưu xuống Database
            var entity = VariantPrice.Create(
                input.VariantId,
                input.OptionalValueId,
                currency,
                input.Price,
                input.DiscountPrice,
                input.Status,
                finalFrom,
                finalTo
            );

            await _priceRepo.AddAsync(entity, ct);
            await _uow.SaveChangesAsync(ct);

            return entity.ToResult();
        }
    }
}
