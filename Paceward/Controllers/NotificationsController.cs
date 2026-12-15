using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.UseCaseDTO.NotificationDTO;
using UrbanStep.Application.Usecase.Notification_UC;

namespace UrbanStep.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/notifications")]
    public sealed class NotificationsController : ControllerBase
    {
        private readonly ICurrentUser _currentUser;
        private readonly GetMyNotifications_UC _getMineUc;
        private readonly MarkNotificationAsRead_UC _markReadUc;

        public NotificationsController(
            ICurrentUser currentUser,
            GetMyNotifications_UC getMineUc,
            MarkNotificationAsRead_UC markReadUc)
        {
            _currentUser = currentUser;
            _getMineUc = getMineUc;
            _markReadUc = markReadUc;
        }

        [HttpGet]
        public async Task<IActionResult> GetMine([FromQuery] GetNotificationsQuery query, CancellationToken ct)
        {
            var result = await _getMineUc.HandleAsync(_currentUser.UserId, query, ct);
            return Ok(result);
        }

        [HttpPut("{id:long}/read")]
        public async Task<IActionResult> MarkAsRead([FromRoute] long id, CancellationToken ct)
        {
            try
            {
                var updated = await _markReadUc.HandleAsync(_currentUser.UserId, id, ct);
                return updated ? NoContent() : NotFound();
            }
            catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        }
    }
}
