using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Patterns.TemplateMethod.AdminCrud;
using UrbanStep.Application.Usecase.OptionalValue_UC.Contexts;
using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO;
using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO.UpdateOptionalValue_DTO;
using UrbanStep.Domain.Entity.EOptional;

namespace UrbanStep.Application.Usecase.OptionalValue_UC
{
    public sealed class UpdateOptionalValue_UC : AdminMutationTemplate<UpdateOptionalValueContext, OptionalValueOutput>
    {
        private readonly IRepository<OptionalValue, int> _repo;

        public UpdateOptionalValue_UC(IRepository<OptionalValue, int> repo)
        {
            _repo = repo;
        }

        public Task<OptionalValueOutput> HandleAsync(UpdateOptionalValueInput input, CancellationToken ct = default)
            => ExecuteTemplateAsync(new UpdateOptionalValueContext(input), ct);

        protected override async Task ValidateAsync(UpdateOptionalValueContext context, CancellationToken ct)
        {
            var input = context.Input;

            if (input.id <= 0)
                throw new ArgumentException("Id is invalid.");
            if (input.OptionTypeId <= 0)
                throw new ArgumentException("OptionTypeId is invalid.");

            context.Value = input.Value?.Trim() ?? string.Empty;
            if (string.IsNullOrWhiteSpace(context.Value))
                throw new ArgumentException("Value is required.");

            if (input.SortOrder < 0)
                throw new ArgumentException("SortOrder cannot be negative.");
            if (input.Price < 0)
                throw new ArgumentException("Price cannot be negative.");

            context.Entity = await _repo.Query(asNoTracking: false)
                .FirstOrDefaultAsync(x => x.Id == input.id, ct);

            if (context.Entity is null)
                throw new KeyNotFoundException($"OptionalValue {input.id} was not found.");

            var existed = await _repo.AnyAsync(
                x => x.Id != input.id &&
                     x.OptionTypeId == input.OptionTypeId &&
                     x.Value == context.Value,
                ct);

            if (existed)
                throw new InvalidOperationException("OptionalValue already exists in this OptionType.");
        }

        protected override Task<OptionalValueOutput> ApplyAsync(UpdateOptionalValueContext context, CancellationToken ct)
        {
            var input = context.Input;

            context.Entity!.OptionTypeId = input.OptionTypeId;
            context.Entity.Value = context.Value;
            context.Entity.SortOrder = input.SortOrder;
            context.Entity.Price = input.Price;

            _repo.Update(context.Entity);
            return Task.FromResult(context.Entity.ToResult());
        }

        protected override Task PersistAsync(UpdateOptionalValueContext context, OptionalValueOutput result, CancellationToken ct)
            => _repo.SaveChangesAsync(ct);
    }
}
