using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Patterns.Orders.Command.Interface;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Patterns.Orders.Command
{
    public sealed class AddOrderItemCommand : IUndoableOrderCommand
    {
        public AddOrderItemCommand(
            int orderId,
            long? productId,
            int productVariantId,
            int optionalValueId,
            int quantity,
            decimal unitPrice,
            decimal discount,
            string sku,
            string name,
            string? optionSummary,
            string? imageUrl)
        {
            if (quantity <= 0) throw new ArgumentOutOfRangeException(nameof(quantity), "Quantity must be > 0.");
            if (unitPrice < 0) throw new ArgumentOutOfRangeException(nameof(unitPrice), "UnitPrice must be >= 0.");
            if (discount < 0) throw new ArgumentOutOfRangeException(nameof(discount), "Discount must be >= 0.");

            OrderId = orderId;
            ProductId = productId;
            ProductVariantId = productVariantId;
            OptionalValueId = optionalValueId;
            Quantity = quantity;
            UnitPrice = unitPrice;
            Discount = discount;
            Sku = sku ?? string.Empty;
            Name = name ?? string.Empty;
            OptionSummary = optionSummary ?? string.Empty;
            ImageUrl = imageUrl ?? string.Empty;
        }

        public int OrderId { get; }
        public long? ProductId { get; }
        public int ProductVariantId { get; }
        public int OptionalValueId { get; }
        public int Quantity { get; }
        public decimal UnitPrice { get; }
        public decimal Discount { get; }
        public string Sku { get; }
        public string Name { get; }
        public string OptionSummary { get; }
        public string ImageUrl { get; }

        private bool _executed;
        private bool _createdNewItem;
        private int _previousQuantity;

        public async Task ExecuteAsync(IOrderCommandContext context, CancellationToken ct = default)
        {
            var order = await context.OrderRepository.Query(asNoTracking: false)
                .Include(o => o.Details)
                .FirstOrDefaultAsync(o => o.OrderID == OrderId, ct)
                ?? throw new KeyNotFoundException($"Order '{OrderId}' not found.");

            if (!order.Status)
            {
                throw new InvalidOperationException("Order is inactive, cannot execute command.");
            }

            var existing = order.Details.FirstOrDefault(d =>
                d.ProductVariantID == ProductVariantId &&
                d.OptionalValueID == OptionalValueId);
            if (existing is null)
            {
                var detail = OrderDetail.Create(
                    orderId: order.OrderID,
                    productId: ProductId,
                    productVariantId: ProductVariantId,
                    optionalValueId: OptionalValueId,
                    quantity: Quantity,
                    unitPrice: UnitPrice,
                    discount: Discount,
                    sku: Sku,
                    name: Name,
                    optionSummary: OptionSummary,
                    imageUrl: ImageUrl);

                order.AddItem(detail);
                _createdNewItem = true;
                _previousQuantity = 0;
            }
            else
            {
                _createdNewItem = false;
                _previousQuantity = existing.Quantity;
                existing.IncreaseQuantity(Quantity);
                order.RecalculateTotalsFromDetails();
            }

            await context.OrderRepository.SaveChangesAsync(ct);
            _executed = true;
        }

        public async Task UndoAsync(IOrderCommandContext context, CancellationToken ct = default)
        {
            if (!_executed)
            {
                throw new InvalidOperationException("Command was not executed, undo is not available.");
            }

            var order = await context.OrderRepository.Query(asNoTracking: false)
                .Include(o => o.Details)
                .FirstOrDefaultAsync(o => o.OrderID == OrderId, ct)
                ?? throw new KeyNotFoundException($"Order '{OrderId}' not found.");

            if (_createdNewItem)
            {
                order.RemoveItem(ProductVariantId, OptionalValueId);
            }
            else
            {
                var existing = order.Details.FirstOrDefault(d =>
                    d.ProductVariantID == ProductVariantId &&
                    d.OptionalValueID == OptionalValueId)
                    ?? throw new KeyNotFoundException($"Order item with variant '{ProductVariantId}' and optional value '{OptionalValueId}' not found.");

                existing.SetQuantity(_previousQuantity);
                order.RecalculateTotalsFromDetails();
            }

            await context.OrderRepository.SaveChangesAsync(ct);
        }
    }
}


