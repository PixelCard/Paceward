namespace UrbanStep.Infrastructure.AI
{
    public sealed class GeminiOptions
    {
        public const string SectionName = "Gemini";

        /// <summary>Gemini API key. MUST NOT be committed to source control.</summary>
        public string ApiKey { get; set; } = string.Empty;

        /// <summary>Model name, e.g. gemini-2.5-pro</summary>
        public string Model { get; set; } = "gemini-2.5-pro";

        /// <summary>Request timeout in seconds</summary>
        public int TimeoutSeconds { get; set; } = 60;
    }
}
