using UrbanStep.Application.Patterns.Observer.Abstractions;
using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Patterns.Observer.Events;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.UseCase.Customer_UC.Loyalty;
using UrbanStep.Application.Patterns.Orders.State.Context;
using UrbanStep.Application.Patterns.Orders.State.Abstractions;
using UrbanStep.Application.UseCaseDTO.OrderDTO.UpdateOrder;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.E_Order;
using UrbanStep.Domain.Entity.EVoucher;
using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Usecase.Voucher_UC;

namespace UrbanStep.Application.UseCase.Order_UC
{
    public sealed class UpdateOrderStatus_UC
    {
        private readonly IRepository<Order, int> _orderRepo;
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly IRepository<Product, long> _productRepo;
        private readonly IRepository<ProductVariant, int> _variantRepo;
        private readonly IRepository<CustomerVoucher, int> _customerVoucherRepo;
        private readonly IRepository<PointTransaction, long> _pointTransactionRepo;
        private readonly IReadOnlyCollection<IOrderState> _states;
        private readonly IUnitOfWorkApplication _uow;
        private readonly IAppLogger<UpdateOrderStatus_UC> _logger;
        private readonly IAppEventDispatcher _eventDispatcher;
        private readonly CustomerLoyaltyPolicy _loyaltyPolicy;

        public UpdateOrderStatus_UC(
            IRepository<Order, int> orderRepo,
            IRepository<Customer, int> customerRepo,
            IRepository<Product, long> productRepo,
            IRepository<ProductVariant, int> variantRepo,
            IRepository<CustomerVoucher, int> customerVoucherRepo,
            IRepository<PointTransaction, long> pointTransactionRepo,
            IEnumerable<IOrderState> states,
            IUnitOfWorkApplication uow,
            IAppLogger<UpdateOrderStatus_UC> logger,
            IAppEventDispatcher eventDispatcher,
            CustomerLoyaltyPolicy loyaltyPolicy)
        {
            _orderRepo = orderRepo;
            _customerRepo = customerRepo;
            _productRepo = productRepo;
            _variantRepo = variantRepo;
            _customerVoucherRepo = customerVoucherRepo;
            _pointTransactionRepo = pointTransactionRepo;
            _states = states.ToArray();
            _uow = uow;
            _logger = logger;
            _eventDispatcher = eventDispatcher;
            _loyaltyPolicy = loyaltyPolicy;
        }

        public async Task ExecuteAsync(
            UpdateOrderStatusRequestDTO req,
            ActorRole actorRole,
            CancellationToken ct = default)
        {
            using var scope = _logger.BeginScope(new Dictionary<string, object?>
            {
                ["module"] = "Order",
                ["useCase"] = nameof(UpdateOrderStatus_UC),
                ["orderId"] = req.OrderID,
                ["targetStatus"] = req.NewStatus,
                ["actorRole"] = actorRole
            });

            _logger.LogInformation(
                "Update order status started. OrderId={OrderId}, TargetStatus={TargetStatus}, ActorRole={ActorRole}",
                req.OrderID,
                req.NewStatus,
                actorRole);

            try
            {
                await _uow.BeginTransactionAsync(ct);

                var order = await _orderRepo.Query(asNoTracking: false)
                    .Include(x => x.Details)
                    .Include(x => x.Payment)
                    .FirstOrDefaultAsync(x => x.OrderID == req.OrderID, ct);
                if (order is null)
                {
                    _logger.LogWarning(null, "Update order status target not found. OrderId={OrderId}", req.OrderID);
                    throw new KeyNotFoundException($"Order '{req.OrderID}' not found.");
                }

                if (!order.Status)
                {
                    _logger.LogWarning(null, "Update order status rejected because order inactive. OrderId={OrderId}", req.OrderID);
                    throw new InvalidOperationException("Order is inactive, cannot update.");
                }

                var ctx = new OrderStateContext(order.OrderStatus, _states);
                var action = MapAction(req.NewStatus);
                var oldStatus = order.OrderStatus;
                var next = await ctx.TransitAsync(action, actorRole, order, ct);

                ctx.MoveTo(next);

                order.OrderStatus = next;
                order.PaymentStatus = ResolveNextPaymentStatus(order, next);

                if (oldStatus != next && next == OrderStatus.DaGiaoThanhCong)
                {
                    var soldQuantityByProduct = order.Details
                        .Where(x => x.ProductID > 0 && x.Quantity > 0)
                        .GroupBy(x => x.ProductID!.Value)
                        .ToDictionary(g => (long)g.Key, g => g.Sum(x => x.Quantity));

                    if (soldQuantityByProduct.Count > 0)
                    {
                        var productIds = soldQuantityByProduct.Keys.Select(x => (long)x).ToList();
                        var productMap = await _productRepo.Query(asNoTracking: false)
                            .Where(p => productIds.Contains(p.ProductID))
                            .ToDictionaryAsync(p => p.ProductID, ct);

                        foreach (var pair in soldQuantityByProduct)
                        {
                            if (!productMap.TryGetValue(pair.Key, out var product))
                            {
                                throw new KeyNotFoundException($"Product '{pair.Key}' not found while updating sold quantity.");
                            }

                            product.SoldQuantity += pair.Value;
                            _productRepo.Update(product);
                        }
                    }

                    var customer = await _customerRepo.Query(asNoTracking: false)
                        .FirstOrDefaultAsync(x => x.CustomerID == order.IDCustomer, ct);

                    if (customer != null)
                    {
                        var earnedPoint = _loyaltyPolicy.CalculateEarnedPoints(order.GrandTotal);
                        customer.MemberPoint = earnedPoint >= int.MaxValue - customer.MemberPoint
                            ? int.MaxValue
                            : customer.MemberPoint + earnedPoint;
                        customer.AvailablePoint = earnedPoint >= int.MaxValue - customer.AvailablePoint
                            ? int.MaxValue
                            : customer.AvailablePoint + earnedPoint;
                        customer.Rank = _loyaltyPolicy.ResolveRank(customer.MemberPoint);
                        _customerRepo.Update(customer);

                        if (earnedPoint > 0)
                        {
                            await _pointTransactionRepo.AddAsync(new PointTransaction
                            {
                                CustomerId = customer.CustomerID,
                                Type = PointTransactionType.EarnFromOrder,
                                DeltaPoint = earnedPoint,
                                BalanceAfter = customer.AvailablePoint,
                                Note = $"Earn from order #{order.OrderID}",
                                CreatedAtUtc = DateTime.UtcNow,
                                OrderId = order.OrderID
                            }, ct);
                        }
                    }
                }

                if (oldStatus != next && next == OrderStatus.GiaoThatBai)
                {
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
                                    $"Khong tim thay bien the san pham Id={pair.Key} de hoan ton kho giao that bai.");
                            }

                            variant.Quantity += pair.Value;
                            _variantRepo.Update(variant);
                        }
                    }

                    await RestoreVoucherIfNeededAsync(order, ct);
                }

                if (!string.IsNullOrWhiteSpace(req.Note))
                {
                    var stamp = DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss");
                    order.OrderNote = string.IsNullOrWhiteSpace(order.OrderNote)
                        ? $"[{stamp}] Status -> {req.NewStatus}. Note: {req.Note}"
                        : $"{order.OrderNote}\n[{stamp}] Status -> {req.NewStatus}. Note: {req.Note}";
                }

                _orderRepo.Update(order);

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

                _logger.LogInformation(
                    "Update order status succeeded. OrderId={OrderId}, NewStatus={NewStatus}",
                    req.OrderID,
                    order.OrderStatus);
            }
            catch (KeyNotFoundException ex)
            {
                await _uow.RollbackAsync(ct);
                _logger.LogWarning(ex, "Update order status failed because order was not found. OrderId={OrderId}", req.OrderID);
                throw;
            }
            catch (InvalidOperationException ex)
            {
                await _uow.RollbackAsync(ct);
                _logger.LogWarning(ex, "Update order status business validation failed. OrderId={OrderId}", req.OrderID);
                throw;
            }
            catch (Exception ex)
            {
                await _uow.RollbackAsync(ct);
                _logger.LogError(ex, "Update order status failed unexpectedly. OrderId={OrderId}", req.OrderID);
                throw;
            }
        }

        private static OrderAction MapAction(OrderStatus target)
            => target switch
            {
                OrderStatus.DangDongGoi => OrderAction.Confirm,
                OrderStatus.DangGiao => OrderAction.ToDelivering,
                OrderStatus.DaGiaoThanhCong => OrderAction.Complete,
                OrderStatus.DaHuy => OrderAction.Cancel,
                OrderStatus.GiaoThatBai => OrderAction.FailDelivery,
                _ => throw new InvalidOperationException($"Khong ho tro chuyen toi trang thai {target}")
            };

        private static PaymentStatus ResolveNextPaymentStatus(Order order, OrderStatus next)
        {
            var paymentCode = order.Payment?.Code?.Trim().ToUpperInvariant() ?? string.Empty;
            var isVnPay = paymentCode == "VNPAY";

            if (isVnPay && order.PaymentStatus == PaymentStatus.DaThanhToan)
            {
                return PaymentStatus.DaThanhToan;
            }

            return next == OrderStatus.DaGiaoThanhCong
                ? PaymentStatus.DaThanhToan
                : PaymentStatus.ChuaThanhToan;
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
    }
}




