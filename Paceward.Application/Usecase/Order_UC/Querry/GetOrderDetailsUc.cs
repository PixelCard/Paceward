using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.UseCaseDTO.OrderDetailsDTO;
using UrbanStep.Application.UseCaseDTO.OrderDTO;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Usecase.Order_UC
{
    public sealed class GetOrderDetailsUc
    {
        private readonly IRepository<Order, int> _orderRepo;
        private readonly IAppLogger<GetOrderDetailsUc> _logger;

        public GetOrderDetailsUc(
            IRepository<Order, int> orderRepo,
            IAppLogger<GetOrderDetailsUc> logger)
        {
            _orderRepo = orderRepo;
            _logger = logger;
        }

        public async Task<OrderInputDTO> ExecuteAsync(int orderId, CancellationToken ct = default)
        {
            using var scope = _logger.BeginScope(new Dictionary<string, object?>
            {
                ["module"] = "Order",
                ["useCase"] = nameof(GetOrderDetailsUc),
                ["orderId"] = orderId
            });

            _logger.LogInformation("Get order details started. OrderId={OrderId}", orderId);

            var order = await _orderRepo.Query(asNoTracking: true)
                .Include(o => o.Details)
                .FirstOrDefaultAsync(o => o.OrderID == orderId, ct);

            if (order is null)
            {
                _logger.LogWarning(null, "Order details not found. OrderId={OrderId}", orderId);
                throw new KeyNotFoundException($"Order '{orderId}' not found.");
            }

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
                dto.Details.Add(new OrderDetailsInputDTO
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

            _logger.LogInformation("Get order details succeeded. OrderId={OrderId}, DetailCount={DetailCount}", orderId, dto.Details.Count);
            return dto;
        }
    }
}

