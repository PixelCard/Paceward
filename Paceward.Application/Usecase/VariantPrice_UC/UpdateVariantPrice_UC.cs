using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Usecase.VariantPrice_UC.Validate;
using UrbanStep.Application.UseCaseDTO.VariantPrice_DTO.UpdateVariantPrice;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantPrice_UC
{
    public sealed class UpdateVariantPrice_UC
    {
        private readonly IRepository<VariantPrice, int> _repo;
        private readonly IUnitOfWorkApplication _uow;

        public UpdateVariantPrice_UC(IRepository<VariantPrice, int> repo, IUnitOfWorkApplication uow)
        {
            _repo = repo;
            _uow = uow;
        }

        public async Task HandleAsync(UpdateVariantPriceInput input, CancellationToken ct)
        {
            // 1. Validate Input
            VariantPriceValidator.Validate(input.Price, input.DiscountPrice, input.ValidFrom, input.ValidTo);
            if (input.OptionalValueId.HasValue && input.OptionalValueId.Value <= 0)
                throw new ArgumentException("OptionalValueId không hợp lệ.");

            // 2. Tìm bản ghi cũ theo ID của Bảng Giá (VariantPriceId)
            var entity = await _repo.GetByIdAsync(input.Id, ct);
            if (entity is null) throw new KeyNotFoundException($"Không tìm thấy cấu hình giá id={input.Id}");
            var targetOptionalValueId = input.OptionalValueId;

            // 3. Kiểm tra trùng lặp nếu có thay đổi ngày tháng
            if (entity.ValidFrom != input.ValidFrom || entity.ValidTo != input.ValidTo)
            {
                var fromCheck = input.ValidFrom ?? entity.ValidFrom ?? DateTime.MinValue;
                var toCheck = input.ValidTo ?? entity.ValidTo ?? DateTime.MaxValue;

                bool isOverlapping = await _repo.AnyAsync(p =>
                    p.Id != input.Id && // QUAN TRỌNG: Trừ chính bản ghi đang sửa ra
                    p.VariantId == entity.VariantId && // Cùng sản phẩm
                    p.OptionalValueId == targetOptionalValueId &&
                    p.Status == PriceStatus.Active && // Chỉ so với giá đang Active
                    p.ValidFrom < toCheck &&
                    p.ValidTo > fromCheck
                , ct);

                if (isOverlapping)
                    throw new InvalidOperationException("Thời gian cập nhật bị trùng với một cấu hình giá khác.");
            }

            // 4. Update thông tin
            entity.Price = input.Price;
            entity.DiscountPrice = input.DiscountPrice;
            entity.Currency = input.Currency;
            entity.OptionalValueId = targetOptionalValueId;
            entity.ValidFrom = input.ValidFrom;
            entity.ValidTo = input.ValidTo;
            entity.Status = input.Status;

            await _uow.SaveChangesAsync(ct);
        }
    }
}
