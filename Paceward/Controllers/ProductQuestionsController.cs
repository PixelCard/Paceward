using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.UseCaseDTO.Question_DTO;
using UrbanStep.Application.Usecase.Question_UC;

namespace UrbanStep.Controllers
{
    [ApiController]
    [Route("api/product-questions")]
    public sealed class ProductQuestionsController : ControllerBase
    {
        [Authorize]
        [HttpGet("products/{productId:long}")]
        public async Task<IActionResult> GetByProduct(
            [FromRoute] long productId,
            [FromServices] GetProductQuestions_UC uc,
            CancellationToken ct)
            => Ok(await uc.HandleAsync(productId, ct));

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> Create(
            [FromBody] CreateProductQuestionRequestDTO body,
            [FromServices] CreateProductQuestion_UC uc,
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
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("admin")]
        public async Task<IActionResult> GetForAdmin(
            [FromQuery] bool? answered,
            [FromServices] GetAdminProductQuestions_UC uc,
            CancellationToken ct)
            => Ok(await uc.HandleAsync(answered, ct));

        [Authorize(Roles = "Admin")]
        [HttpPut("{productQuestionThreadId:long}/answer")]
        public async Task<IActionResult> Answer(
            [FromRoute] long productQuestionThreadId,
            [FromBody] AnswerProductQuestionRequestDTO body,
            [FromServices] AnswerProductQuestion_UC uc,
            CancellationToken ct)
        {
            try
            {
                await uc.HandleAsync(productQuestionThreadId, body, ct);
                return NoContent();
            }
            catch (ArgumentException ex)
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
