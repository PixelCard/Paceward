using Microsoft.EntityFrameworkCore;
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Interface.Email;
using UrbanStep.Application.Patterns.Observer.Abstractions;
using UrbanStep.Application.Patterns.Observer.Events;
using UrbanStep.Application.UseCaseDTO.EmailDTO;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.ENotification;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.Patterns.Observer.Handlers
{
    public sealed class OrderStatusChangedNotificationHandler : IAppEventHandler<OrderStatusChangedEvent>
    {
        private readonly IRepository<Customer, int> _customerRepo;
        private readonly IRepository<Notification, long> _notificationRepo;
        private readonly IEmailSender _emailSender;

        public OrderStatusChangedNotificationHandler(
            IRepository<Customer, int> customerRepo,
            IRepository<Notification, long> notificationRepo,
            IEmailSender emailSender)
        {
            _customerRepo = customerRepo;
            _notificationRepo = notificationRepo;
            _emailSender = emailSender;
        }

        public async Task HandleAsync(OrderStatusChangedEvent appEvent, CancellationToken ct = default)
        {
            var customer = await _customerRepo.Query(asNoTracking: true)
                .Include(x => x.Account)
                .Where(x => x.CustomerID == appEvent.CustomerId)
                .Select(x => new
                {
                    x.IDAccount,
                    x.Name,
                    Email = x.Account.Email
                })
                .FirstOrDefaultAsync(ct);

            if (customer is null || customer.IDAccount <= 0)
                return;

            var notification = new Notification
            {
                AccountId = customer.IDAccount,
                SubjectType = NotificationSubjectType.Order,
                SubjectId = appEvent.OrderId,
                Title = "Order status updated",
                Description = $"Order #{appEvent.OrderId} changed from {appEvent.OldStatus} to {appEvent.NewStatus}.",
                CreatedAt = appEvent.ChangedAt,
                IsRead = false
            };

            await _notificationRepo.AddAsync(notification, ct);
            await SendDeliveryStatusEmailAsync(appEvent, customer.Email, customer.Name, ct);
        }

        private async Task SendDeliveryStatusEmailAsync(
            OrderStatusChangedEvent appEvent,
            string? email,
            string customerName,
            CancellationToken ct)
        {
            if (string.IsNullOrWhiteSpace(email))
                return;

            var isDelivered = appEvent.NewStatus == OrderStatus.DaGiaoThanhCong;
            var isFailed = appEvent.NewStatus == OrderStatus.GiaoThatBai;
            if (!isDelivered && !isFailed)
                return;

            var subject = isDelivered
                ? $"Paceward - Don hang #{appEvent.OrderId} da giao thanh cong"
                : $"Paceward - Don hang #{appEvent.OrderId} giao hang khong thanh cong";

            var statusText = isDelivered ? "da giao thanh cong" : "giao hang khong thanh cong";
            var safeName = System.Net.WebUtility.HtmlEncode(customerName);
            var body = $@"
                <p>Xin chao {safeName},</p>
                <p>Don hang <strong>#{appEvent.OrderId}</strong> cua ban {statusText}.</p>
                <p>Ban co the vao muc <strong>Don hang cua toi</strong> hoac trang <strong>Tra cuu don hang</strong> de xem chi tiet.</p>
                <p>Cam on ban da mua sam tai UrbanStep.</p>";

            try
            {
                await _emailSender.SendAsync(new EmailMessage(
                    To: email,
                    Subject: subject,
                    Body: body), ct);
            }
            catch
            {
                // Email failure must not block order status update.
            }
        }
    }
}
