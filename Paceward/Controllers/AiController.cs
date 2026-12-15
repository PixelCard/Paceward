using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.Abstractions.AI;

namespace UrbanStep.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public sealed class AiController : ControllerBase
    {
        private readonly IAiService _ai;

        public AiController(IAiService ai) => _ai = ai;

        public sealed record AskAiDto(string Prompt, float? Temperature = null, int? MaxOutputTokens = null);

        [HttpPost("ask")]
        public async Task<IActionResult> Ask([FromBody] AskAiDto dto, CancellationToken ct)
        {
            var result = await _ai.GenerateAsync(new AiRequest(dto.Prompt, dto.Temperature, dto.MaxOutputTokens), ct);
            return Ok(result);
        }
    }
}
