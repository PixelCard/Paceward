using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Role_DTO;
using UrbanStep.Application.UseCaseDTO.Role_DTO.GetRoleByID;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Role_UC
{
    public sealed class GetRoleById_UC
    {
        private readonly IRepository<Role, int> _repo;

        public GetRoleById_UC(IRepository<Role, int> repo)
        {
            _repo = repo;
        }

        public async Task<RoleOutputDTO> HandleAsync(GetRoleByID input, CancellationToken ct = default)
        {
            if (input.IDRole <= 0)
                throw new ArgumentException("IDRole không hợp lệ.");

            var entity = await _repo.GetByIdAsync(input.IDRole, ct);
            if (entity is null)
                throw new KeyNotFoundException($"Không tìm thấy Role với IDRole = {input.IDRole}");

            return entity.ToResult();
        }
    }
}
