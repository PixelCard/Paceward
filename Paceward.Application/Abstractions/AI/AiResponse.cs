namespace UrbanStep.Application.Abstractions.AI
{
    public sealed record AiResponse(
     string Text,
     string? ModelVersion = null,
     int? PromptTokens = null,
     int? OutputTokens = null,
     int? TotalTokens = null
 );
}
