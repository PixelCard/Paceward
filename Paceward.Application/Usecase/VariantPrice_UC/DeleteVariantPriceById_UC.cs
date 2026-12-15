using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCaseDTO.VariantPrice_DTO.DeleteVariantPrice;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Application.Usecase.VariantPrice_UC
{
    public sealed class DeleteVariantPriceById_UC
    {
        private readonly IRepository<VariantPrice, int> _repo;
        private readonly IUnitOfWorkApplication _uow;

        public DeleteVariantPriceById_UC(IRepository<VariantPrice, int> repo, IUnitOfWorkApplication uow)
        {
            _repo = repo;
            _uow = uow;
        }
        public async Task HandleAsync(DeleteVariantPricebyID_Input input, CancellationToken ct = default)
        {
            if (input.Id <= 0)
                throw new ArgumentException("Id không hợp lệ.");

            var entity = await _repo.GetByIdAsync(input.Id, ct);

            if (entity is null) 
                throw new KeyNotFoundException($"VariantPrice id={input.Id} không tồn tại.");

            _repo.Remove(entity);
            await _uow.SaveChangesAsync(ct);
        }
    }
}
