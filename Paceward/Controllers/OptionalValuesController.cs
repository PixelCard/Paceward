using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO;
using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO.DeleteOptionalValue_DTO;
using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO.GetByIdOptionalValue_DTO;
using UrbanStep.Application.UseCaseDTO.OptionalValue_DTO.UpdateOptionalValue_DTO;
using UrbanStep.Application.Usecase.OptionalValue_UC;

namespace UrbanStep.Api.Controllers
{
    [ApiController]
    [Route("api/optional-values")]
    public sealed class OptionalValuesController : ControllerBase
    {
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromServices] GetAllOptionalValues_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(ct);
            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(
            [FromRoute] int id,
            [FromServices] GetOptionalValueById_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(new GetByIdOptionalValueInput(id), ct);
            return Ok(result);
        }

        [HttpGet("by-option-type/{optionTypeId:int}")]
        public async Task<IActionResult> GetByOptionTypeId(
            [FromRoute] int optionTypeId,
            [FromServices] GetOptionalValuesByOptionTypeId_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(optionTypeId, ct);
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Create(
            [FromBody] OptionalValueInput input,
            [FromServices] CreateOptionalValue_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(input, ct);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(
            [FromRoute] int id,
            [FromBody] OptionalValueInput input,
            [FromServices] UpdateOptionalValue_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(
                new UpdateOptionalValueInput(id, input.OptionTypeId, input.Value, input.SortOrder, input.Price), // :contentReference[oaicite:11]{index=11}
                ct
            );
            return Ok(result);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(
            [FromRoute] int id,
            [FromServices] DeleteOptionalValue_UC uc,
            CancellationToken ct)
        {
            var ok = await uc.HandleAsync(new DeleteOptionalValueInput(id), ct); // :contentReference[oaicite:12]{index=12}
            return ok ? NoContent() : NotFound();
        }
    }
}
