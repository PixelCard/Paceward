using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Customer_DTO;
using UrbanStep.Application.UseCaseDTO.Customer_DTO.getCustomerByUserID;
using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.Usecase.Customer_UC
{
    public sealed class GetCustomerByUserId_UC
    {
        private readonly IRepository<Customer, int> _repo;

        public GetCustomerByUserId_UC(IRepository<Customer, int> repo)
        {
            _repo = repo;
        }

        public async Task<IReadOnlyList<CustomerOutputDTO>> HandleAsync(CustomerGetCustomerByUserID_Request input, CancellationToken ct = default)
        {
            if (input.userid <= 0) throw new ArgumentException("userid không hợp lệ.");

            // Xóa Include
            var list = await _repo.Query(asNoTracking: true)
                .Where(x => x.IDAccount == input.userid)
                .OrderByDescending(x => x.CustomerID)
                .ToListAsync(ct);

            return list.Select(x => x.ToResult()).ToList();
        }
    }
}