using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.OrderDTO;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.E_Order;
using Microsoft.EntityFrameworkCore;

namespace UrbanStep.Application.Usecase.Order_UC
{
    public sealed class TrackPublicOrderUc
    {
        private readonly IRepository<Order, int> _orderRepo;
        private readonly IRepository<Customer, int> _customerRepo;

        public TrackPublicOrderUc(
            IRepository<Order, int> orderRepo,
            IRepository<Customer, int> customerRepo)
        {
            _orderRepo = orderRepo;
            _customerRepo = customerRepo;
        }

        public async Task<OrderInputDTO> ExecuteAsync(int orderId, string phone, CancellationToken ct = default)
        {
            var normalizedPhone = NormalizePhone(phone);
            if (orderId <= 0 && string.IsNullOrWhiteSpace(normalizedPhone))
                throw new ArgumentException("So dien thoai khong hop le.");

            var order = orderId > 0
                ? await FindByOrderIdAsync(orderId, ct)
                : await FindLatestByPhoneAsync(normalizedPhone, ct);

            if (order is null)
                throw new KeyNotFoundException("Khong tim thay don hang.");

            if (orderId > 0 && !string.IsNullOrWhiteSpace(normalizedPhone) &&
                NormalizePhone(order.Customer?.sdt) != normalizedPhone)
            {
                throw new KeyNotFoundException("Khong tim thay don hang phu hop voi so dien thoai.");
            }

            return MapToDto(order);
        }

        public async Task<List<OrderInputDTO>> ExecuteListAsync(string phone, CancellationToken ct = default)
        {
            var normalizedPhone = NormalizePhone(phone);
            if (string.IsNullOrWhiteSpace(normalizedPhone))
                throw new ArgumentException("So dien thoai khong hop le.");

            var orders = await _orderRepo.Query(asNoTracking: true)
                .Include(x => x.Customer)
                .Include(x => x.Details)
                .Where(x => x.Customer.sdt != null &&
                    x.Customer.sdt.Replace(" ", string.Empty)
                        .Replace("-", string.Empty)
                        .Replace(".", string.Empty) == normalizedPhone)
                .OrderBy(x => x.OrderStatus == OrderStatus.DaGiaoThanhCong || x.OrderStatus == OrderStatus.DaHuy)
                .ThenByDescending(x => x.OrderTime)
                .ThenByDescending(x => x.OrderID)
                .ToListAsync(ct);

            if (orders.Count == 0)
                throw new KeyNotFoundException("Khong tim thay don hang.");

            return orders.Select(MapToDto).ToList();
        }

        private Task<Order?> FindByOrderIdAsync(int orderId, CancellationToken ct)
            => _orderRepo.Query(asNoTracking: true)
                .Include(x => x.Customer)
                .Include(x => x.Details)
                .FirstOrDefaultAsync(x => x.OrderID == orderId, ct);

        private Task<Order?> FindLatestByPhoneAsync(string normalizedPhone, CancellationToken ct)
            => _orderRepo.Query(asNoTracking: true)
                .Include(x => x.Customer)
                .Include(x => x.Details)
                .Where(x => x.Customer.sdt != null &&
                    x.Customer.sdt.Replace(" ", string.Empty)
                        .Replace("-", string.Empty)
                        .Replace(".", string.Empty) == normalizedPhone)
                .OrderByDescending(x => x.OrderTime)
                .ThenByDescending(x => x.OrderID)
                .FirstOrDefaultAsync(ct);

        private static OrderInputDTO MapToDto(Order order)
        {
            var dto = new OrderInputDTO
            {
                OrderID = order.OrderID,
                OrderTime = order.OrderTime,
                IDCustomer = order.IDCustomer,
                PaymentID = order.PaymentID,
                PaymentStatus = order.PaymentStatus,
                OrderNote = order.OrderNote,
                OrderStatus = order.OrderStatus,
                Subtotal = order.Subtotal,
                DiscountTotal = order.DiscountTotal,
                ShippingFee = order.ShippingFee,
                GrandTotal = order.GrandTotal,
                Status = order.Status
            };

            foreach (var d in order.Details)
            {
                dto.Details.Add(new UseCaseDTO.OrderDetailsDTO.OrderDetailsInputDTO
                {
                    ProductID = d.ProductID,
                    ProductVariantID = d.ProductVariantID,
                    OptionalValueID = d.OptionalValueID,
                    Quantity = d.Quantity,
                    UnitPrice = d.UnitPrice,
                    Discount = d.Discount,
                    TotalPrice = d.TotalPrice,
                    SKU = d.SKU,
                    Name = d.Name,
                    OptionSummary = d.OptionSummary,
                    ImageUrl = d.ImageUrl
                });
            }

            return dto;
        }

        private static string NormalizePhone(string? value)
            => new string((value ?? string.Empty).Where(char.IsDigit).ToArray());
    }
}
