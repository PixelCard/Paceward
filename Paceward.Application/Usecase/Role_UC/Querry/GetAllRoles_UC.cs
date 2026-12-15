using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Role_DTO;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Application.Usecase.Role_UC
{
    public sealed class GetAllRoles_UC
    {
        private readonly IRepository<Role, int> _repo;

        public GetAllRoles_UC(IRepository<Role, int> repo)
        {
            _repo = repo;
        }

        public async Task<IReadOnlyList<RoleOutputDTO>> HandleAsync(CancellationToken ct = default)
        {
            var list = await _repo.Query(asNoTracking: true)
                .OrderBy(x => x.IDRole)
                .Select(x => x.ToResult())
                .ToListAsync(ct);

            return list;
        }
    }
}
