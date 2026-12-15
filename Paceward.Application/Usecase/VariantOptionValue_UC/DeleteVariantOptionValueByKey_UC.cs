using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.VariantOptionValue_DTO.DeleteVariantOptionValue;
using UrbanStep.Domain.Entity.EVariant;
using Microsoft.EntityFrameworkCore;

namespace UrbanStep.Application.Usecase.VariantOptionValue_UC
{
    public sealed class DeleteVariantOptionValueByKey_UC
    {
        private readonly IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> _optionRepo;
        private readonly IRepository<VariantPrice, int> _priceRepo;

        public DeleteVariantOptionValueByKey_UC(
            IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> optionRepo,
            IRepository<VariantPrice, int> priceRepo)
        {
            _optionRepo = optionRepo;
            _priceRepo = priceRepo;
        }

        public async Task<bool> HandleAsync(DeleteVariantOptionalValueByKey_Input input, CancellationToken ct = default)
        {
            if (input.VariantId <= 0)
                throw new ArgumentException("VariantId không hợp lệ.");

            if (input.OptionalValueId <= 0)
                throw new ArgumentException("OptionalValueId không hợp lệ.");

            var entity = await _optionRepo.GetByIdAsync((input.VariantId, input.OptionalValueId), ct);
            if (entity is null)
                return false;

            var linkedPrices = await _priceRepo.Query()
                .Where(x => x.VariantId == input.VariantId && x.OptionalValueId == input.OptionalValueId)
                .ToListAsync(ct);

            foreach (var price in linkedPrices)
                _priceRepo.Remove(price);

            _optionRepo.Remove(entity);
            await _optionRepo.SaveChangesAsync(ct);
            return true;
        }
    }
}
