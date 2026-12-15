using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.UseCaseDTO.Review_DTO;
using UrbanStep.Application.Usecase.Review_UC;

namespace UrbanStep.Controllers
{
    [ApiController]
    [Route("api/reviews")]
    public sealed class ProductReviewsController : ControllerBase
    {
        [HttpGet("products/{productId:long}")]
        public async Task<IActionResult> GetByProduct(
            [FromRoute] long productId,
            [FromServices] GetProductReviews_UC uc,
            CancellationToken ct)
            => Ok(await uc.HandleAsync(productId, ct));

        [Authorize]
        [HttpGet("orders/{orderId:int}/mine")]
        public async Task<IActionResult> GetMyOrderReviewStatus(
            [FromRoute] int orderId,
            [FromServices] GetMyOrderReviewStatus_UC uc,
            CancellationToken ct)
        {
            try
            {
                return Ok(await uc.HandleAsync(orderId, ct));
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> Create(
            [FromBody] CreateProductReviewRequestDTO body,
            [FromServices] CreateProductReview_UC uc,
            CancellationToken ct)
        {
            try
            {
                return Ok(await uc.HandleAsync(body, ct));
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }
    }
}
