using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.Common.Excecption;
using UrbanStep.Application.Usecase.Account_UC;
using UrbanStep.Application.Usecase.Account_UC.Block;
using UrbanStep.Application.Usecase.Account_UC.CRUD;
using UrbanStep.Application.UseCaseDTO.Account_DTO.GetAccountByID;
using UrbanStep.Application.UseCaseDTO.Account_DTO.GetAccountByRole;
using UrbanStep.Application.UseCaseDTO.Account_DTO.LockAccountDTO;
using UrbanStep.Application.UseCaseDTO.Account_DTO.LockAccountDTO.LockAccountRequest;
using UrbanStep.Application.UseCaseDTO.Account_DTO.LockAccountDTO.UnclockAccountRequest;
using UrbanStep.Application.UseCaseDTO.Account_DTO.Management;

namespace UrbanStep.Api.Controllers
{
    [ApiController]
    [Route("api/accounts")]
    [Authorize(Roles = "Admin")]
    public sealed class AccountsController : ControllerBase
    {
     
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromServices] GetAllAccounts_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(ct);
            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(
            [FromRoute] int id,
            [FromServices] GetAccountById_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(new getAccountByID(id), ct);
            return Ok(result);
        }

        [HttpGet("{id:int}/detail")]
        public async Task<IActionResult> GetDetail(
            [FromRoute] int id,
            [FromServices] GetAccountManagementDetail_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(id, ct);
            return Ok(result);
        }

        [HttpGet("by-role/{roleId:int}")]
        public async Task<IActionResult> GetByRole(
            [FromRoute] int roleId,
            [FromServices] GetAccountsByRole_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(new GetAccountByRoleOutputDTO(roleId), ct);
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> CreateLocal(
            [FromBody] CreateLocalAccountRequestDTO input,
            [FromServices] CreateLocalAccount_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(input, ct);
            return CreatedAtAction(nameof(GetDetail), new { id = result.IDAccount }, result);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateManaged(
            [FromRoute] int id,
            [FromBody] UpdateManagedAccountRequestDTO input,
            [FromServices] UpdateManagedAccount_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(id, input, ct);
            return Ok(result);
        }

        [HttpPost("{id:int}/lock")]
        public async Task<IActionResult> Lock([FromRoute]int id, [FromServices] LockAccountUseCase _lockUc, [FromBody] LockAccountRequest req, CancellationToken ct)
        {
            try
            {
                var actorId = int.TryParse(User.FindFirst("id")?.Value, out var x) ? x : (int?)null;
                var res = await _lockUc.ExecuteAsync(new AccountLockInput(id,req, actorId), ct);
                return Ok(res);
            }
            catch (ValidationException ex) { return BadRequest(new { message = ex.Message }); }
            catch (NotFoundException ex) { return NotFound(new { message = ex.Message }); }
        }

        [HttpPost("{id:int}/unlock")]
        public async Task<IActionResult> Unlock([FromRoute]int id,[FromServices]UnlockAccountUseCase _unlockUc, [FromBody] UnlockAccountRequest req, CancellationToken ct)
        {
            try
            {
                var actorId = int.TryParse(User.FindFirst("id")?.Value, out var x) ? x : (int?)null;
                var res = await _unlockUc.ExecuteAsync(new AccontUnclockInput(id,req,actorId),ct);
                return Ok(res);
            }
            catch (ValidationException ex) { return BadRequest(new { message = ex.Message }); }
            catch (NotFoundException ex) { return NotFound(new { message = ex.Message }); }
        }
    }
}
