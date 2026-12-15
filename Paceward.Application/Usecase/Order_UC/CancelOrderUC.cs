using UrbanStep.Application.Patterns.Observer.Abstractions;
using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Patterns.Observer.Events;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Patterns.Orders.State.Context;
using UrbanStep.Application.Patterns.Orders.State.Abstractions;
using UrbanStep.Application.UseCaseDTO.OrderDTO.CancelOrder;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.E_Order;
using UrbanStep.Domain.Entity.EVoucher;
using Microsoft.EntityFrameworkCore;

namespace UrbanStep.Application.Usecase.Order_UC
{
    public sealed class CancelOrderUC
    {
        private readonly IRepository<Order, int> _orderRepo;
        private readonly IRepository<ProductVariant, int> _variantRepo;
        private readonly IRepository<Product, long> _productRepo;
        private readonly IRepository<CustomerVoucher, int> _customerVoucherRepo;
        private readonly IReadOnlyCollection<IOrderState> _states;
        private readonly IUnitOfWorkApplication _uow;
        private readonly IAppLogger<CancelOrderUC> _logger;
        private readonly IAppEventDispatcher _eventDispatcher;

        public CancelOrderUC(
            IRepository<Order, int> orderRepo,
            IRepository<ProductVariant, int> variantRepo,
            IRepository<Product, long> productRepo,
            IRepository<CustomerVoucher, int> customerVoucherRepo,
            IEnumerable<IOrderState> states,
            IUnitOfWorkApplication uow,
            IAppLogger<CancelOrderUC> logger,
            IAppEventDispatcher eventDispatcher)
        {
            _orderRepo = orderRepo;
            _variantRepo = variantRepo;
            _productRepo = productRepo;
            _customerVoucherRepo = customerVoucherRepo;
            _states = states.ToArray();
            _uow = uow;
            _logger = logger;
            _eventDispatcher = eventDispatcher;
        }

        public async Task ExecuteAsync(
            CancelOrderRequestDTO req,
            ActorRole actorRole,
            CancellationToken ct = default)
        {
            using var scope = _logger.BeginScope(new Dictionary<string, object?>
            {
                ["module"] = "Order",
                ["useCase"] = nameof(CancelOrderUC),
                ["orderId"] = req.OrderID,
                ["actorRole"] = actorRole
            });

            _logger.LogInformation("Cancel order started. OrderId={OrderId}, ActorRole={ActorRole}", req.OrderID, actorRole);

            try
            {
                await _uow.BeginTransactionAsync(ct);

                if (string.IsNullOrWhiteSpace(req.Reason))
                    throw new ArgumentException("Cancel reason is required.", nameof(req.Reason));

                var order = await _orderRepo.Query(asNoTracking: false)
                    .Include(x => x.Details)
                    .Include(x => x.Payment)
                    .FirstOrDefaultAsync(x => x.OrderID == req.OrderID, ct);

                if (order is null)
                {
                    _logger.LogWarning(null, "Cancel order target not found. OrderId={OrderId}", req.OrderID);
                    throw new KeyNotFoundException($"Order '{req.OrderID}' not found.");
                }

                if (!order.Status)
                {
                    _logger.LogWarning(null, "Cancel order rejected because order inactive. OrderId={OrderId}", req.OrderID);
                    throw new InvalidOperationException("Order is inactive, cannot cancel.");
                }

                var ctx = new OrderStateContext(order.OrderStatus, _states);
                var oldStatus = order.OrderStatus;
                var next = await ctx.TransitAsync(OrderAction.Cancel, actorRole, order, ct);

                ctx.MoveTo(next);
                order.OrderStatus = next;
                order.PaymentStatus = ResolveCancelledPaymentStatus(order);

                var stamp = DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss");
                var cancelNote = $"[{stamp}] CANCEL. Reason: {req.Reason}";
                order.OrderNote = string.IsNullOrWhiteSpace(order.OrderNote)
                    ? cancelNote
                    : $"{order.OrderNote}\n{cancelNote}";

                _orderRepo.Update(order);

                if (oldStatus != next && next == OrderStatus.DaHuy)
                {
                    // Hoàn tồn kho theo từng biến thể trong chi tiết đơn.
                    var restockByVariant = order.Details
                        .Where(x => x.ProductVariantID > 0 && x.Quantity > 0)
                        .GroupBy(x => x.ProductVariantID)
                        .ToDictionary(g => g.Key, g => g.Sum(x => x.Quantity));

                    if (restockByVariant.Count > 0)
                    {
                        var variantIds = restockByVariant.Keys.ToList();
                        var variantMap = await _variantRepo.Query(asNoTracking: false)
                            .Where(v => variantIds.Contains(v.Id))
                            .ToDictionaryAsync(v => v.Id, ct);

                        foreach (var pair in restockByVariant)
                        {
                            if (!variantMap.TryGetValue(pair.Key, out var variant))
                            {
                                throw new KeyNotFoundException(
                                    $"Không tìm thấy biến thể sản phẩm Id={pair.Key} để hoàn tồn kho.");
                            }

                            variant.Quantity += pair.Value;
                            _variantRepo.Update(variant);
                        }
                    }

                    await RestoreVoucherIfNeededAsync(order, ct);
                }

                if (oldStatus != next)
                {
                    await _eventDispatcher.PublishAsync(
                        new OrderStatusChangedEvent(
                            order.OrderID,
                            order.IDCustomer,
                            oldStatus,
                            next,
                            DateTime.UtcNow),
                        ct);
                }

                await _uow.SaveChangesAsync(ct);
                await _uow.CommitAsync(ct);

                _logger.LogInformation("Cancel order succeeded. OrderId={OrderId}", req.OrderID);
            }
            catch (ArgumentException ex)
            {
                await _uow.RollbackAsync(ct);
                _logger.LogWarning(ex, "Cancel order failed due to invalid input. OrderId={OrderId}", req.OrderID);
                throw;
            }
            catch (KeyNotFoundException ex)
            {
                await _uow.RollbackAsync(ct);
                _logger.LogWarning(ex, "Cancel order failed because order was not found. OrderId={OrderId}", req.OrderID);
                throw;
            }
            catch (InvalidOperationException ex)
            {
                await _uow.RollbackAsync(ct);
                _logger.LogWarning(ex, "Cancel order business validation failed. OrderId={OrderId}", req.OrderID);
                throw;
            }
            catch (Exception ex)
            {
                await _uow.RollbackAsync(ct);
                _logger.LogError(ex, "Cancel order failed unexpectedly. OrderId={OrderId}", req.OrderID);
                throw;
            }
        }

        private async Task RestoreVoucherIfNeededAsync(Order order, CancellationToken ct)
        {
            if (!order.CustomerVoucherId.HasValue)
            {
                return;
            }

            var voucher = await _customerVoucherRepo.Query(asNoTracking: false)
                .FirstOrDefaultAsync(x => x.CustomerVoucherId == order.CustomerVoucherId.Value, ct);

            if (voucher is null || voucher.Status != CustomerVoucherStatus.Used)
            {
                return;
            }

            voucher.Status = CustomerVoucherStatus.Unused;
            voucher.UsedAtUtc = null;
            _customerVoucherRepo.Update(voucher);
        }

        private static PaymentStatus ResolveCancelledPaymentStatus(Order order)
        {
            var paymentCode = order.Payment?.Code?.Trim().ToUpperInvariant() ?? string.Empty;
            var isVnPayPaid = paymentCode == "VNPAY" && order.PaymentStatus == PaymentStatus.DaThanhToan;
            return isVnPayPaid ? PaymentStatus.DaThanhToan : PaymentStatus.ChuaThanhToan;
        }
    }
}




