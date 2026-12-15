using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.UseCaseDTO.Role_DTO;
using UrbanStep.Application.UseCaseDTO.Role_DTO.DeleteRole;
using UrbanStep.Application.UseCaseDTO.Role_DTO.GetRoleByID;
using UrbanStep.Application.UseCaseDTO.Role_DTO.UpdateRole;
using UrbanStep.Application.Usecase.Role_UC;

namespace UrbanStep.Api.Controllers
{
    [ApiController]
    [Route("api/roles")]
    public sealed class RolesController : ControllerBase
    {
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromServices] GetAllRoles_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(ct);
            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(
            [FromRoute] int id,
            [FromServices] GetRoleById_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(new GetRoleByID(id), ct);
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Create(
            [FromBody] RoleDTOInput input,
            [FromServices] CreateRole_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(input, ct);
            return CreatedAtAction(nameof(GetById), new { id = result.IDRole }, result);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(
            [FromRoute] int id,
            [FromBody] RoleDTOInput input,
            [FromServices] UpdateRole_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(new UpdateRoleDTO(id, input.TenRole), ct);
            return Ok(result);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(
            [FromRoute] int id,
            [FromServices] DeleteRole_UC uc,
            CancellationToken ct)
        {
            var ok = await uc.HandleAsync(new DeleteRoleInput(id), ct);
            return ok ? NoContent() : NotFound();
        }
    }
}
