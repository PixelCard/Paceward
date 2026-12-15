using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using UrbanStep.Application.UseCase.Customer_UC;
using UrbanStep.Application.Usecase.Customer_UC;
using UrbanStep.Application.UseCaseDTO.Customer_DTO.getCustomerByID;
using UrbanStep.Application.UseCaseDTO.Customer_DTO.getCustomerByUserID;

namespace UrbanStep.Api.Controllers
{
    [ApiController]
    [Route("api/customers")]
    [Authorize]
    public sealed class CustomersController : ControllerBase
    {
        public sealed class UpdateMyCustomerBody
        {
            public string Name { get; set; } = string.Empty;
            public string Sdt { get; set; } = string.Empty;
            public string Address { get; set; } = string.Empty;
        }

        // 1) GET ALL: Chỉ Admin mới được xem danh sách
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll(
            [FromServices] GetAllCustomers_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(ct);
            return Ok(result);
        }

        // 2) GET BY ID: Chỉ Admin mới được xem chi tiết bất kỳ ai
        [HttpGet("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetById(
            [FromRoute] int id,
            [FromServices] GetCustomerById_UC uc,
            CancellationToken ct)
        {
            try
            {
                var result = await uc.HandleAsync(new InputGetCustomerByID(id), ct);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // 3) GET BY USER ID: Customer tự xem của mình HOẶC Admin xem
        [HttpGet("by-user/{userId:int}")]
        public async Task<IActionResult> GetByUserId(
            [FromRoute] int userId,
            [FromServices] GetCustomerByUserId_UC uc,
            CancellationToken ct)
        {
            var currentUserIdStr = User.FindFirst("AccountId")?.Value ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;

            if (currentUserIdStr != null)
            {
                int currentId = int.Parse(currentUserIdStr);
                if (currentUserRole != "Admin" && currentId != userId)
                {
                    return Forbid(); 
                }
            }

            var result = await uc.HandleAsync(new CustomerGetCustomerByUserID_Request(userId), ct);
            return Ok(result);
        }

        // 4) UPDATE MY INFO: User tự cập nhật thông tin của mình
        [HttpPut("me")]
        public async Task<IActionResult> UpdateMyInfo(
            [FromBody] UpdateMyCustomerBody body,
            [FromServices] UpdateMyCustomerInfo_UC uc,
            CancellationToken ct)
        {
            try
            {
                var result = await uc.HandleAsync(body.Name, body.Sdt, body.Address, ct);
                return Ok(result);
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

        // 5) CUSTOMER LOYALTY SUMMARY: User tự xem loyalty của chính mình
        [HttpGet("me/loyalty")]
        public async Task<IActionResult> GetMyLoyaltySummary(
            [FromServices] GetMyLoyaltySummary_UC uc,
            CancellationToken ct)
        {
            try
            {
                var result = await uc.HandleAsync(ct);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // 6) BACKFILL LOYALTY: Chỉ Admin được chạy thủ công (để tính lại điểm cho user cũ)
        [HttpPost("loyalty/backfill")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> BackfillLoyalty(
            [FromServices] BackfillCustomerLoyalty_UC uc,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(ct);
            return Ok(result);
        }
    }
}