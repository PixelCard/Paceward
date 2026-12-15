using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Patterns.TemplateMethod.AdminCrud;
using UrbanStep.Application.Usecase.OptionalValue_UC.Contexts;
using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO;
using UrbanStep.Domain.Entity.EOptional;

namespace UrbanStep.Application.Usecase.OptionalValue_UC
{
    public sealed class CreateOptionalValue_UC : AdminMutationTemplate<CreateOptionalValueContext, OptionalValueOutput>
    {
        private readonly IRepository<OptionalValue, int> _repo;

        public CreateOptionalValue_UC(IRepository<OptionalValue, int> repo)
        {
            _repo = repo;
        }

        public Task<OptionalValueOutput> HandleAsync(OptionalValueInput input, CancellationToken ct = default)
            => ExecuteTemplateAsync(new CreateOptionalValueContext(input), ct);

        protected override async Task ValidateAsync(CreateOptionalValueContext context, CancellationToken ct)
        {
            var input = context.Input;
            if (input.OptionTypeId <= 0)
                throw new ArgumentException("OptionTypeId is invalid.");

            context.Value = input.Value?.Trim() ?? string.Empty;
            if (string.IsNullOrWhiteSpace(context.Value))
                throw new ArgumentException("Value is required.");

            if (input.SortOrder < 0)
                throw new ArgumentException("SortOrder cannot be negative.");

            if (input.Price < 0)
                throw new ArgumentException("Price cannot be negative.");

            var existed = await _repo.AnyAsync(
                x => x.OptionTypeId == input.OptionTypeId && x.Value == context.Value,
                ct);

            if (existed)
                throw new InvalidOperationException("OptionalValue already exists in this OptionType.");
        }

        protected override async Task<OptionalValueOutput> ApplyAsync(CreateOptionalValueContext context, CancellationToken ct)
        {
            context.Entity = context.Input.ToEnity();
            context.Entity.Value = context.Value;
            await _repo.AddAsync(context.Entity, ct);
            return context.Entity.ToResult();
        }

        protected override Task PersistAsync(CreateOptionalValueContext context, OptionalValueOutput result, CancellationToken ct)
            => _repo.SaveChangesAsync(ct);
    }
}
