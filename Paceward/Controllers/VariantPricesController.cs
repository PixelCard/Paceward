using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore; 
using System.Security.Claims; 
using UrbanStep.Application.Interface.Common;
using UrbanStep.Application.Usecase.VariantPrice_UC;
using UrbanStep.Application.Usecase.VariantPrice_UC.Querry;
using UrbanStep.Application.UseCaseDTO.VariantPrice_DTO;
using UrbanStep.Application.UseCaseDTO.VariantPrice_DTO.DeleteVariantPrice;
using UrbanStep.Application.UseCaseDTO.VariantPrice_DTO.getAllPrice_ByVariantId;
using UrbanStep.Application.UseCaseDTO.VariantPrice_DTO.getVariantPriceById;
using UrbanStep.Application.UseCaseDTO.VariantPrice_DTO.UpdateVariantPrice;
using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.API.Controllers
{
    [ApiController]
    [Route("api/variant-prices")]
    public sealed class VariantPricesController : ControllerBase
    {
        [HttpPost]
        [ProducesResponseType(typeof(VariantPriceOutputDTO), StatusCodes.Status201Created)]
        public async Task<IActionResult> Create(
            [FromServices] CreateVariantPrice_UC uc,
            [FromBody] VariantPriceInputDTO input,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(input, ct);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(
            [FromServices] GetVariantPriceById_UC uc,
            int id,
            CancellationToken ct)
        {
            var result = await uc.HandleAsync(new getVariantPriceById_Input(id), ct);
            return Ok(result);
        }
        [HttpGet("{id:int}/calculate")]
        public async Task<IActionResult> GetCalculatedPrice(
            [FromServices] GetPriceByVariantId_UC uc,
            [FromServices] IRepository<Customer, int> customerRepo,
            int id,
            [FromQuery] int? accountId,
            [FromQuery] int? rank,
            CancellationToken ct = default)
        {
            CustomerRank currentRank = CustomerRank.Standard;

            // Ưu tiên rank truyền vào để preview nhanh từ FE
            if (rank.HasValue && Enum.IsDefined(typeof(CustomerRank), rank.Value))
            {
                currentRank = (CustomerRank)rank.Value;
            }
            else
            {
                int? resolvedAccountId = accountId;

                if (!resolvedAccountId.HasValue && User.Identity?.IsAuthenticated == true)
                {
                    var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                    if (int.TryParse(userIdString, out int userId))
                        resolvedAccountId = userId;
                }

                if (resolvedAccountId.HasValue)
                {
                    var customer = await customerRepo.Query(asNoTracking: true)
                        .FirstOrDefaultAsync(x => x.IDAccount == resolvedAccountId.Value, ct);

                    if (customer != null)
                        currentRank = customer.Rank;
                }
            }

            var finalPrice = await uc.HandleAsync(id, currentRank, ct);

            return Ok(new
            {
                variantPriceId = id,
                price = finalPrice,
                appliedRank = currentRank.ToString(),
                discountRate = currentRank switch
                {
                    CustomerRank.Silver => 0.03m,
                    CustomerRank.Gold => 0.07m,
                    CustomerRank.Diamond => 0.10m,
                    _ => 0m
                }
            });
        }

        [HttpPut]
        public async Task<IActionResult> Update(
            [FromServices] UpdateVariantPrice_UC uc,
            [FromBody] UpdateVariantPriceInput input,
            CancellationToken ct)
        {
            await uc.HandleAsync(input, ct);
            return Ok(new { message = "Cập nhật thành công" });
        }

        // 5) DELETE
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(
            [FromServices] DeleteVariantPriceById_UC uc,
            int id,
            CancellationToken ct)
        {
            await uc.HandleAsync(new DeleteVariantPricebyID_Input(id), ct);
            return NoContent();
        }
        [HttpGet]
        public async Task<IActionResult> GetAllByVariantId(
          [FromServices] GetAllPriceByVariantId_UC uc,
          [FromQuery] int variantId, 
          [FromQuery] int? optionalValueId,
          CancellationToken ct)
        {
            var result = await uc.HandleAsync(new getAll_VariantPrice_ByVariantId(variantId, optionalValueId), ct);
            return Ok(result);
        }
    }
}
