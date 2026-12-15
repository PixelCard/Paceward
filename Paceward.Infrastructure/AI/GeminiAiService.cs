using Microsoft.Extensions.Options;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using UrbanStep.Application.Abstractions.AI;

namespace UrbanStep.Infrastructure.AI
{
    public sealed class GeminiAiService : IAiService
    {
        private static readonly JsonSerializerOptions JsonOpt = new(JsonSerializerDefaults.Web);
        private readonly HttpClient _http;
        private readonly GeminiOptions _opt;

        public GeminiAiService(HttpClient http, IOptions<GeminiOptions> opt)
        {
            _http = http;
            _opt = opt.Value;

            if (string.IsNullOrWhiteSpace(_opt.ApiKey))
                throw new InvalidOperationException("Gemini ApiKey is missing. Set Gemini:ApiKey via user-secrets or env var.");

            _http.Timeout = TimeSpan.FromSeconds(Math.Max(5, _opt.TimeoutSeconds));
            _http.DefaultRequestHeaders.Accept.Clear();
            _http.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
        }

        public async Task<AiResponse> GenerateAsync(AiRequest request, CancellationToken ct = default)
        {
            if (string.IsNullOrWhiteSpace(request.Prompt))
                throw new ArgumentException("Prompt must not be empty.", nameof(request));

            var url = $"https://generativelanguage.googleapis.com/v1beta/models/{_opt.Model}:generateContent";

            // Gemini REST request body
            var bodyObj = new
            {
                contents = new[]
                {
                new
                {
                    parts = new[] { new { text = request.Prompt } }
                }
            },
                generationConfig = new
                {
                    temperature = 0.7,
                    maxOutputTokens = 300
                }
            };

            using var msg = new HttpRequestMessage(HttpMethod.Post, url);
            msg.Headers.Add("x-goog-api-key", _opt.ApiKey);
            msg.Content = new StringContent(JsonSerializer.Serialize(bodyObj, JsonOpt), Encoding.UTF8, "application/json");

            using var res = await _http.SendAsync(msg, ct);
            var json = await res.Content.ReadAsStringAsync(ct);

            if (!res.IsSuccessStatusCode)
                throw new Exception($"Gemini API error {(int)res.StatusCode}: {json}");

            // Parse response: candidates[0].content.parts[0].text + usageMetadata
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;

            var text = root.GetProperty("candidates")[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString() ?? string.Empty;

            string? modelVersion = root.TryGetProperty("modelVersion", out var mv) ? mv.GetString() : null;

            int? promptTokens = null, outputTokens = null, totalTokens = null;

            if (root.TryGetProperty("usageMetadata", out var usage))
            {
                if (usage.TryGetProperty("promptTokenCount", out var p))
                    promptTokens = p.GetInt32();

                if (usage.TryGetProperty("candidatesTokenCount", out var c)) 
                    outputTokens = c.GetInt32();

                if (usage.TryGetProperty("totalTokenCount", out var t)) 
                    totalTokens = t.GetInt32();
            }

            return new AiResponse(text, modelVersion, promptTokens, outputTokens, totalTokens);
        }
    }
}
