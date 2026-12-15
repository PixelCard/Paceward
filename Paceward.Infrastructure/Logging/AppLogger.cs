using Microsoft.Extensions.Logging;
using UrbanStep.Application.Abstractions.Logging;
namespace UrbanStep.Infrastructure.Logging
{
    public sealed class AppLogger<T> : IAppLogger<T>
    {
        private readonly ILogger<T> _logger;

        public AppLogger(ILogger<T> logger)
        {
            _logger = logger;
        }

        public void LogInformation(string messageTemplate, params object?[] args)
            => _logger.LogInformation(messageTemplate, args);

        public void LogWarning(Exception? ex, string messageTemplate, params object?[] args)
            => _logger.LogWarning(ex, messageTemplate, args);

        public void LogError(Exception ex, string messageTemplate, params object?[] args)
            => _logger.LogError(ex, messageTemplate, args);

        public IDisposable BeginScope(IDictionary<string, object?> scopeData)
            => _logger.BeginScope(scopeData) ?? EmptyScope.Instance;

        private sealed class EmptyScope : IDisposable
        {
            public static readonly EmptyScope Instance = new();
            public void Dispose() { }
        }
    }
}
