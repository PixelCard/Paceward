using Google.Apis.Auth;
using Microsoft.AspNetCore.Mvc;
using UrbanStep.Application.Common.Excecption;

namespace UrbanStep.Middleware
{
    public sealed class GlobalExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<GlobalExceptionMiddleware> _logger;

        public GlobalExceptionMiddleware(
            RequestDelegate next,
            ILogger<GlobalExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                if (context.Response.HasStarted)
                {
                    _logger.LogError(ex, "Response already started, skipping global exception handling.");
                    throw;
                }

                await HandleExceptionAsync(context, ex);
            }
        }

        private async Task HandleExceptionAsync(HttpContext context, Exception ex)
        {
            var (statusCode, title, expected) = MapException(ex);

            if (expected)
            {
                _logger.LogWarning(ex, "Request failed with expected exception. Path={Path}", context.Request.Path);
            }
            else
            {
                _logger.LogError(ex, "Request failed with unexpected exception. Path={Path}", context.Request.Path);
            }

            var correlationId = ResolveCorrelationId(context);
            context.Response.Headers[CorrelationIdMiddleware.HeaderName] = correlationId;

            var problem = new ProblemDetails
            {
                Type = $"https://httpstatuses.com/{statusCode}",
                Title = title,
                Status = statusCode,
                Detail = statusCode == StatusCodes.Status500InternalServerError
                    ? "An unexpected error occurred."
                    : ex.Message,
                Instance = context.Request.Path
            };

            problem.Extensions["traceId"] = System.Diagnostics.Activity.Current?.Id ?? context.TraceIdentifier;
            problem.Extensions["correlationId"] = correlationId;

            context.Response.StatusCode = statusCode;
            context.Response.ContentType = "application/problem+json";
            await context.Response.WriteAsJsonAsync(problem);
        }

        private static (int statusCode, string title, bool expected) MapException(Exception ex)
            => ex switch
            {
                ValidationException or ArgumentException or InvalidJwtException
                    => (StatusCodes.Status400BadRequest, "Bad Request", true),

                NotFoundException or KeyNotFoundException
                    => (StatusCodes.Status404NotFound, "Not Found", true),

                UnauthorizedAccessException
                    => (StatusCodes.Status401Unauthorized, "Unauthorized", true),

                InvalidOperationException
                    => (StatusCodes.Status409Conflict, "Conflict", true),

                _ => (StatusCodes.Status500InternalServerError, "Internal Server Error", false)
            };

        private static string ResolveCorrelationId(HttpContext context)
        {
            if (context.Items.TryGetValue(CorrelationIdMiddleware.ItemKey, out var value)
                && value is string correlationIdFromItems
                && !string.IsNullOrWhiteSpace(correlationIdFromItems))
            {
                return correlationIdFromItems;
            }

            if (context.Request.Headers.TryGetValue(CorrelationIdMiddleware.HeaderName, out var headerValue)
                && !string.IsNullOrWhiteSpace(headerValue))
            {
                return headerValue.ToString();
            }

            return Guid.NewGuid().ToString("N");
        }
    }
}
