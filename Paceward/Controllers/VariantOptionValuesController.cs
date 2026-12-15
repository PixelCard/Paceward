using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.UseCaseDTO.VariantOptionValue_DTO;
using UrbanStep.Application.UseCaseDTO.VariantOptionValue_DTO.DeleteVariantOptionValue;
using UrbanStep.Application.UseCaseDTO.VariantOptionValue_DTO.getVariantOptionValue;
using UrbanStep.Application.UseCaseDTO.VariantOptionValue_DTO.UpdateVariantOptionalValue;
using UrbanStep.Application.Usecase.VariantOptionValue_UC;
using UrbanStep.Application.Usecase.VariantOptionValue_UC.Querry;

namespace UrbanStep.Api.Controllers
{
    [ApiController]
    [Route("api/variant-option-values")]
    public sealed class VariantOptionValuesController : ControllerBase
    {
        private readonly ILogger<VariantOptionValuesController> _logger;

        public VariantOptionValuesController(ILogger<VariantOptionValuesController> logger)
        {
            _logger = logger;
        }

        [HttpGet("by-variant/{variantId:int}")]
        public async Task<IActionResult> GetByVariantId(
            [FromRoute] int variantId,
            [FromServices] GetVariantOptionValuesByVariantId_UC uc,
            CancellationToken ct)
        {
            _logger.LogInformation("GetByVariantId requested. VariantId={VariantId}", variantId);
            var result = await uc.HandleAsync(variantId, ct);
            _logger.LogInformation("GetByVariantId success. VariantId={VariantId}, Count={Count}", variantId, result?.Count ?? 0);
            return Ok(result);
        }

        [HttpGet("by-key")]
        public async Task<IActionResult> GetByCompositeKey(
            [FromQuery] int variantId,
            [FromQuery] int optionalValueId,
            [FromServices] GetVariantOptionValueByCompositeKey_UC uc,
            CancellationToken ct)
        {
            _logger.LogInformation("GetByCompositeKey requested. VariantId={VariantId}, OptionalValueId={OptionalValueId}", variantId, optionalValueId);
            var result = await uc.HandleAsync(new getVariantOptionValueByID_Input(variantId, optionalValueId), ct);
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Create(
            [FromBody] VariantOptionValueInput_DTO input,
            [FromServices] CreateVariantOptionValue_UC uc,
            CancellationToken ct)
        {
            _logger.LogInformation("Create requested. VariantId={VariantId}, OptionalValueId={OptionalValueId}", input?.VariantId, input?.OptionalValueId);
            var result = await uc.HandleAsync(input, ct);
            return CreatedAtAction(
                nameof(GetByCompositeKey),
                new { variantId = result.VariantId, optionalValueId = result.OptionalValueId },
                result);
        }

        // Legacy route: id == OptionalValueId, require current variantId in query.
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateVariantId(
            [FromRoute] int id,
            [FromQuery] int variantId,
            [FromBody] int newVariantId,
            [FromServices] UpdateVariantOptionValueById_UC uc,
            CancellationToken ct)
        {
            _logger.LogInformation(
                "Update requested. CurrentVariantId={CurrentVariantId}, OptionalValueId={OptionalValueId}, NewVariantId={NewVariantId}",
                variantId,
                id,
                newVariantId);
            var result = await uc.HandleAsync(
                new UpdateVariantOptionValueById_Input(variantId, id, newVariantId),
                ct);

            return Ok(result);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(
            [FromRoute] int id,
            [FromQuery] int variantId,
            [FromServices] DeleteVariantOptionValueById_UC uc,
            CancellationToken ct)
        {
            _logger.LogInformation("Delete by id requested. VariantId={VariantId}, OptionalValueId={OptionalValueId}", variantId, id);
            var ok = await uc.HandleAsync(new DeleteVariantOptionalValue_Input(variantId, id), ct);
            return ok ? NoContent() : NotFound();
        }

        [HttpDelete("by-key")]
        public async Task<IActionResult> DeleteByCompositeKey(
            [FromQuery] int variantId,
            [FromQuery] int optionalValueId,
            [FromServices] DeleteVariantOptionValueByKey_UC uc,
            CancellationToken ct)
        {
            _logger.LogInformation("Delete by key requested. VariantId={VariantId}, OptionalValueId={OptionalValueId}", variantId, optionalValueId);
            var ok = await uc.HandleAsync(new DeleteVariantOptionalValueByKey_Input(variantId, optionalValueId), ct);
            return ok ? NoContent() : NotFound();
        }
    }
}
