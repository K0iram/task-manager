using System.Text;

namespace FunctionTodos.Api.Services;

public sealed record JwtSettings(string Issuer, string Audience, string Secret)
{
    private const string DevelopmentSecret = "development-only-token-secret-change-for-real-deployments";

    public static JwtSettings FromConfiguration(IConfiguration configuration, IHostEnvironment environment)
    {
        var issuer = configuration["Auth:Issuer"] ?? "function-todos";
        var audience = configuration["Auth:Audience"] ?? "function-todos";
        var secret = configuration["Auth:TokenSecret"];

        if (string.IsNullOrWhiteSpace(secret))
        {
            if (!environment.IsDevelopment())
            {
                throw new InvalidOperationException("Auth:TokenSecret must be configured.");
            }

            secret = DevelopmentSecret;
        }

        if (Encoding.UTF8.GetByteCount(secret) < 32)
        {
            throw new InvalidOperationException("Auth:TokenSecret must be at least 32 bytes.");
        }

        return new JwtSettings(issuer, audience, secret);
    }
}
