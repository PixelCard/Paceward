using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.Usecase.Category_UC;
using UrbanStep.Application.UseCaseDTO.Category_DTO;
using UrbanStep.Application.UseCaseDTO.Category_DTO.Update;

namespace UrbanStep.API.Controllers
{
    [ApiController]
    [Route("api/categories")]
    public class CategoryController : ControllerBase
    {
        [HttpPost]
        public async Task<IActionResult> Create(
            [FromServices] CreateCategory_UC uc,
            [FromBody] CategoryInput input,
            CancellationToken ct)
        {
            try
            {
                var result = await uc.HandleAsync(input, ct);
                return CreatedAtAction(nameof(GetById), new { id = result.id }, result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // GetAll: dùng cho dropdown
        [HttpGet("all")]
        public async Task<IActionResult> GetAll(
            [FromServices] GetAllCategories_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(ct);
            return Ok(result);
        }

        // Paging + keyword: /api/categories?pageIndex=1&pageSize=10&keyword=abc
        [HttpGet]
        public async Task<IActionResult> GetPaged(
            [FromServices] GetPagedCategories_UC uc,
            [FromQuery] CategoryPagedRequest req,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(req, ct);
            return Ok(result);
        }

        [HttpGet("{id:long}")]
        public async Task<IActionResult> GetById(
            [FromServices] GetCategoryById_UC uc,
            [FromRoute] long id,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(id, ct);
            return result is null ? NotFound() : Ok(result);
        }

        [HttpPut("{id:long}")]
        public async Task<IActionResult> Update(
            [FromServices] UpdateCategory_UC uc,
            [FromRoute] long id,
            [FromBody] CategoryUpdateInput input,
            CancellationToken ct)
        {
            try
            {
                var result = await uc.HandleAsync(id, input, ct);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{id:long}")]
        public async Task<IActionResult> Delete(
            [FromServices] DeleteCategory_UC uc,
            [FromRoute] long id,
            CancellationToken ct)
        {
            try
            {
                await uc.HandleAsync(id, ct);
                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }
    }
}
