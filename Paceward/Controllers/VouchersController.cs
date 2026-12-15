using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.UseCaseDTO.Voucher_DTO;
using UrbanStep.Application.Usecase.Voucher_UC;

namespace UrbanStep.Controllers
{
    [ApiController]
    [Route("api/vouchers")]
    public sealed class VouchersController : ControllerBase
    {
        [Authorize(Roles = "Admin")]
        [HttpGet("campaigns")]
        public async Task<IActionResult> GetCampaigns(
            [FromQuery] bool? isActive,
            [FromServices] GetVoucherCampaigns_UC uc,
            CancellationToken ct)
            => Ok(await uc.HandleAsync(isActive, ct));

        [Authorize(Roles = "Admin")]
        [HttpPost("campaigns")]
        public async Task<IActionResult> CreateCampaign(
            [FromBody] VoucherCampaignUpsertInputDTO body,
            [FromServices] CreateVoucherCampaign_UC uc,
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
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("campaigns/{id:int}")]
        public async Task<IActionResult> UpdateCampaign(
            [FromRoute] int id,
            [FromBody] VoucherCampaignUpsertInputDTO body,
            [FromServices] UpdateVoucherCampaign_UC uc,
            CancellationToken ct)
        {
            try
            {
                return Ok(await uc.HandleAsync(id, body, ct));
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

        [Authorize]
        [HttpGet("redeemable")]
        public async Task<IActionResult> GetRedeemableCampaigns(
            [FromServices] GetRedeemableVoucherCampaigns_UC uc,
            CancellationToken ct)
        {
            try
            {
                return Ok(await uc.HandleAsync(ct));
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        [Authorize]
        [HttpPost("campaigns/{id:int}/redeem")]
        public async Task<IActionResult> RedeemVoucher(
            [FromRoute] int id,
            [FromServices] RedeemVoucher_UC uc,
            CancellationToken ct)
        {
            try
            {
                return Ok(await uc.HandleAsync(id, ct));
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        [Authorize]
        [HttpGet("my")]
        public async Task<IActionResult> GetMyVouchers(
            [FromServices] GetMyCustomerVouchers_UC uc,
            CancellationToken ct)
        {
            try
            {
                return Ok(await uc.HandleAsync(ct));
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }
    }
}
