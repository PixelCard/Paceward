using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.Usecase.Provider_UC;
using UrbanStep.Application.UseCaseDTO.Provider_DTO;
using UrbanStep.Application.UseCaseDTO.Provider_DTO.Delete;
using UrbanStep.Application.UseCaseDTO.Provider_DTO.getById;
using UrbanStep.Application.UseCaseDTO.Provider_DTO.Update;

namespace UrbanStep.API.Controllers
{
    [ApiController]
    [Route("api/providers")]
    public class ProviderController : ControllerBase
    {
        [HttpPost]
        public async Task<IActionResult> Create(
            [FromServices] CreateProvider_UC uc,
            [FromBody] ProviderInput input,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(input, ct);
            return CreatedAtAction(nameof(GetById), new { id = result.ProviderID }, result);
        }

        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromServices] GetAllProviders_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(ct);
            return Ok(result);
        }

        [HttpGet("{id:long}")]
        public async Task<IActionResult> GetById(
            [FromServices] GetProviderById_UC uc,
            [FromRoute] long id,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(new ProviderGetByIdInput(id), ct);
            return result is null ? NotFound() : Ok(result);
        }

        [HttpPut("{id:long}")]
        public async Task<IActionResult> Update(
            [FromServices] UpdateProvider_UC uc,
            [FromRoute] long id,
            [FromBody] ProviderUpdateInput input,
            CancellationToken ct)
        {
            try
            {
                var result = await uc.HandleAsync(id, input, ct);
                return result is null ? NotFound() : Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }


        [HttpDelete("{id:long}")]
        public async Task<IActionResult> Delete(
            [FromServices] DeleteProvider_UC uc,
            [FromRoute] long id,
            CancellationToken ct)
        {
            try
            {
                await uc.HandleAsync(new ProviderDeleteInput(id), ct);
                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }
    }
}
