namespace UrbanStep.Application.Abstractions.AI
{
    public interface IAiService
    {
        Task<AiResponse> GenerateAsync(AiRequest request, CancellationToken ct = default);
    }
}
