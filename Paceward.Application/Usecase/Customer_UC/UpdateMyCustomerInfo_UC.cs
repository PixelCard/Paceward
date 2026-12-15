using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.Customer_DTO;
using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.Usecase.Customer_UC
{
    public sealed class UpdateMyCustomerInfo_UC
    {
        private readonly IRepository<Customer, int> _repo;
        private readonly ICurrentUser _currentUser;

        public UpdateMyCustomerInfo_UC(
            IRepository<Customer, int> repo,
            ICurrentUser currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<CustomerOutputDTO> HandleAsync(string name, string sdt, string address, CancellationToken ct = default)
        {
            var safeName = (name ?? string.Empty).Trim();
            var safePhone = (sdt ?? string.Empty).Trim();
            var safeAddress = (address ?? string.Empty).Trim();

            if (string.IsNullOrWhiteSpace(safeName))
                throw new ArgumentException("Ho va ten khong duoc de trong.");
            if (string.IsNullOrWhiteSpace(safePhone))
                throw new ArgumentException("So dien thoai khong duoc de trong.");
            if (string.IsNullOrWhiteSpace(safeAddress))
                throw new ArgumentException("Dia chi giao hang khong duoc de trong.");

            var userId = _currentUser.UserId;

            var customer = await _repo.Query(asNoTracking: false)
                .FirstOrDefaultAsync(x => x.IDAccount == userId, ct);

            if (customer is null)
                throw new KeyNotFoundException("Khong tim thay thong tin khach hang.");

            customer.Name = safeName;
            customer.sdt = safePhone;
            customer.address = safeAddress;

            _repo.Update(customer);
            await _repo.SaveChangesAsync(ct);

            return customer.ToResult();
        }
    }
}
