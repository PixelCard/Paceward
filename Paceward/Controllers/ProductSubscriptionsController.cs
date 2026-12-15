using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.UseCaseDTO.NotificationDTO;
using UrbanStep.Application.Usecase.Notification_UC;

namespace UrbanStep.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/product-subscriptions")]
    public sealed class ProductSubscriptionsController : ControllerBase
    {
        private readonly ICurrentUser _currentUser;
        private readonly CreateProductSubscription_UC _createUc;
        private readonly GetMyProductSubscriptions_UC _getMineUc;
        private readonly UnsubscribeProduct_UC _unsubscribeUc;

        public ProductSubscriptionsController(
            ICurrentUser currentUser,
            CreateProductSubscription_UC createUc,
            GetMyProductSubscriptions_UC getMineUc,
            UnsubscribeProduct_UC unsubscribeUc)
        {
            _currentUser = currentUser;
            _createUc = createUc;
            _getMineUc = getMineUc;
            _unsubscribeUc = unsubscribeUc;
        }

        [HttpPost]
        public async Task<IActionResult> Subscribe(
            [FromBody] CreateProductSubscriptionRequest request,
            CancellationToken ct)
        {
            try
            {
                var result = await _createUc.HandleAsync(_currentUser.UserId, request, ct);
                return Ok(result);
            }
            catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
            catch (KeyNotFoundException ex) { return NotFound(new { message = ex.Message }); }
            catch (InvalidOperationException ex) { return Conflict(new { message = ex.Message }); }
        }

        [HttpGet]
        public async Task<IActionResult> GetMine(CancellationToken ct)
        {
            var result = await _getMineUc.HandleAsync(_currentUser.UserId, ct);
            return Ok(result);
        }

        [HttpDelete("{productId:long}")]
        public async Task<IActionResult> Unsubscribe([FromRoute] long productId, CancellationToken ct)
        {
            try
            {
                var removed = await _unsubscribeUc.HandleAsync(_currentUser.UserId, productId, ct);
                return removed ? NoContent() : NotFound();
            }
            catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        }
    }
}
