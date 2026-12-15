using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.Usecase.Product_UC;
using UrbanStep.Application.UseCaseDTO.Product_DTO;
using UrbanStep.Application.UseCaseDTO.Product_DTO.DeleteProduct;
using UrbanStep.Application.UseCaseDTO.Product_DTO.GetByID;
using UrbanStep.Application.UseCaseDTO.Product_DTO.UpdateProduct;

namespace UrbanStep.API.Controllers
{
    [ApiController]
    [Route("api/products")]
    public class ProductController : ControllerBase
    {
        [HttpPost]
        public async Task<IActionResult> Create(
            [FromServices] CreateProduct_UC uc,
            [FromBody] ProductDTOInput input,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(input, ct);

            return CreatedAtAction(nameof(GetById), new { id = result.ProductID }, result);
        }

        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromServices] GetAllProducts_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(ct);
            return Ok(result);
        }

        [HttpGet("{id:long}")]
        public async Task<IActionResult> GetById(
         [FromServices] GetProductById_UC uc,
         [FromRoute] long id,
          CancellationToken ct)
        {
            var result = await uc.HandleAsync(new ProductGetByIDInput(id), ct);
            if (result is null) return NotFound();
            return Ok(result);
        }


        [HttpPut("{id:long}")]
        public async Task<IActionResult> Update(
            [FromServices] UpdateProduct_UC uc,
            [FromRoute] long id,
            [FromBody] UpdateProductInput input,
            CancellationToken ct)
        {
            if (id != input.ProductID) return BadRequest("ProductID mismatch.");

            var result = await uc.HandleAsync(input, ct);
            if (result is null) return NotFound();
            return Ok(result);
        }

        [HttpDelete("{id:long}")]
        public async Task<IActionResult> Delete(
            [FromServices] DeleteProduct_UC uc,
            [FromRoute] long id,
            [FromBody] DeleteProductInput input,
            CancellationToken ct)
        {
            if (id != input.ProductID)
                return BadRequest("ProductID mismatch.");

            var ok = await uc.HandleAsync(input, ct);

            if (!ok)
                return NotFound();

            return NoContent();
        }

        [HttpDelete("{id:long}/permanent")]
        public async Task<IActionResult> PermanentDelete(
            [FromServices] PermanentDeleteProduct_UC uc,
            [FromRoute] long id,
            [FromBody] DeleteProductInput input,
            CancellationToken ct)
        {
            if (id != input.ProductID)
                return BadRequest("ProductID mismatch.");

            var ok = await uc.HandleAsync(input, ct);
            if (!ok) return NotFound();
            return NoContent();
        }
    }
}
