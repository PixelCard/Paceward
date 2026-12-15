using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.Usecase.Statistics_UC;
using UrbanStep.Application.UseCaseDTO.StatisticsDTO;

namespace UrbanStep.Controllers
{
    [ApiController]
    [Route("api/statistics")]
    public class StatisticsController : ControllerBase
    {
        [Authorize(Roles = "Admin,admin")]
        [HttpGet("revenue")]
        public async Task<IActionResult> GetRevenue(
            [FromQuery] RevenueStatisticsQueryDTO query,
            [FromServices] GetRevenueStatisticsUc uc,
            CancellationToken ct)
        {
            if (!string.IsNullOrWhiteSpace(query.GroupBy) &&
                !string.Equals(query.GroupBy, "day", StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new { message = "Only groupBy=day is supported." });
            }

            var result = await uc.ExecuteAsync(query, ct);
            return Ok(result);
        }
    }
}
