namespace UrbanStep.Application.Abstractions.AI
{
    public sealed record AiRequest(
       string Prompt,
       float? Temperature = null,
       int? MaxOutputTokens = null
   );
}
