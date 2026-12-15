using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.Usecase.ProductVariant_UC;
using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO;
using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO.GetByIdDTO;
using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO.UpdateDTO;
using UrbanStep.Application.UseCaseDTO.ProductVariant_DTO.DeleteDTO_ProductVariant;

namespace UrbanStep.API.Controllers
{
    [ApiController]
    [Route("api/product-variants")]
    public class ProductVariantController : ControllerBase
    {
        [HttpPost]
        public async Task<IActionResult> Create(
            [FromServices] CreateProductVariant_UC uc,
            [FromBody] ProductVariantInput input,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(input, ct);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }

        // GET /api/product-variants?productId=123
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromServices] GetAllProductVariants_UC uc,
            [FromQuery] long? productId,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(productId, ct);
            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(
            [FromServices] GetByIdProductVariant_UC uc,
            [FromRoute] int id,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(new GetById_ProductVariant_DTOcs(id), ct);
            return Ok(result);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(
            [FromServices] UpdateProductVariant_UC uc,
            [FromRoute] int id,
            [FromBody] UpdateDTO_ProductVariant body,
            CancellationToken ct)
        {
            if (body.Id != id) return BadRequest(new { message = "Id không khớp với dữ liệu trong body." });

            var result = await uc.HandleAsync(body, ct);
            return Ok(result);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(
            [FromServices] DeleteProductVariant_UC uc,
            [FromRoute] int id,
            CancellationToken ct)
        {
            await uc.HandleAsync(new ProductVariantDelete_DTO(id), ct);
            return NoContent();
        }
    }
}
