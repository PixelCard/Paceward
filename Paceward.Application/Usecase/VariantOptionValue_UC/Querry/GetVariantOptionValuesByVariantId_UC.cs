using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.VariantOptionValue_DTO;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantOptionValue_UC.Querry
{
    public sealed class GetVariantOptionValuesByVariantId_UC
    {
        private readonly IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> _repo;

        public GetVariantOptionValuesByVariantId_UC(IRepository<VariantOptionValue, (int VariantId, int OptionalValueId)> repo)
        {
            _repo = repo;
        }

        public async Task<IReadOnlyList<VariantOptionValueOutput_DTO>> HandleAsync(int variantId, CancellationToken ct = default)
        {
            if (variantId <= 0)
                throw new ArgumentException("variantId không hợp lệ.");

            var list = await _repo.Query(asNoTracking: true)
                .Where(x => x.VariantId == variantId)
                .OrderBy(x => x.OptionalValueId)
                .Select(x => x.ToResult())
                .ToListAsync(ct);

            return list;
        }
    }
}
