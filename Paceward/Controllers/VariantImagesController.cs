using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.UseCaseDTO.NewFolder;
using UrbanStep.Application.UseCaseDTO.VariantImage.DeleteVariantImage;
using UrbanStep.Application.UseCaseDTO.VariantImage.GetVariantImage;
using UrbanStep.Application.UseCaseDTO.VariantImage.UpdateVariantImage;
using UrbanStep.Application.Usecase.VariantImage_UC;
using UrbanStep.Application.Usecase.VariantImage_UC.Querry;

namespace UrbanStep.Api.Controllers
{
    [ApiController]
    [Route("api/variant-images")]
    public sealed class VariantImagesController : ControllerBase
    {
        [HttpPost]
        [Consumes("multipart/form-data")] // 1. Báo hiệu API nhận file
        public async Task<IActionResult> Create(
             [FromForm] VariantImageInputDTO input, // 2. Đổi [FromBody] -> [FromForm]
             [FromServices] CreateVariantImage_UC uc,
             CancellationToken ct)
        {
            var result = await uc.HandleAsync(input, ct);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(
            [FromRoute] int id,
            [FromServices] GetVariantImageById_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(new getVariantImagebyIDinput(id), ct);
            return Ok(result);
        }

        [HttpGet("by-variant/{variantId:int}")]
        public async Task<IActionResult> GetByVariantId(
            [FromRoute] int variantId,
            [FromServices] GetVariantImagesByVariantId_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(variantId, ct);
            return Ok(result);
        }

        [HttpGet("shared/by-option-value")]
        public async Task<IActionResult> GetSharedByOptionValue(
            [FromQuery] int variantId,
            [FromQuery] int optionalValueId,
            [FromServices] GetSharedVariantImagesByOptionValue_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(variantId, optionalValueId, ct);
            return Ok(result);
        }

        [HttpPost("shared")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> CreateShared(
            [FromForm] VariantImageInputDTO input,
            [FromServices] CreateSharedVariantImage_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(input, ct);
            return Ok(result);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(
            [FromRoute] int id,
            [FromBody] UpdateVariantImageInput input,
            [FromServices] UpdateVariantImage_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(id, input, ct);
            return Ok(result);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(
            [FromRoute] int id,
            [FromServices] DeleteVariantImage_UC uc,
            CancellationToken ct)
        {
            var ok = await uc.HandleAsync(new DeleteVariantImageInput(id), ct);
            return ok ? NoContent() : NotFound();
        }

        [HttpDelete("shared/{id:int}")]
        public async Task<IActionResult> DeleteShared(
            [FromRoute] int id,
            [FromServices] DeleteSharedVariantImage_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(id, ct);
            return Ok(result);
        }
    }
}
