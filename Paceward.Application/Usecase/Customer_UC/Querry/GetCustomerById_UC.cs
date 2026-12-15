using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Customer_DTO;
using UrbanStep.Application.UseCaseDTO.Customer_DTO.getCustomerByID;
using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.Usecase.Customer_UC
{
    public sealed class GetCustomerById_UC
    {
        private readonly IRepository<Customer, int> _repo;

        public GetCustomerById_UC(IRepository<Customer, int> repo)
        {
            _repo = repo;
        }

        public async Task<CustomerOutputDTO> HandleAsync(InputGetCustomerByID input, CancellationToken ct = default)
        {
            if (input.IDCustomer <= 0) throw new ArgumentException("ID không hợp lệ.");

            // Xóa Include
            var entity = await _repo.Query(asNoTracking: true)
                .FirstOrDefaultAsync(x => x.CustomerID == input.IDCustomer, ct);

            if (entity is null)
                throw new KeyNotFoundException($"Không tìm thấy Customer ID = {input.IDCustomer}");

            return entity.ToResult();
        }
    }
}