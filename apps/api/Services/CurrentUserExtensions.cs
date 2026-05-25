using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace FunctionTodos.Api.Services;

public static class CurrentUserExtensions
{
    public static int? GetUserId(this ClaimsPrincipal principal)
    {
        var value = principal.FindFirstValue(JwtRegisteredClaimNames.Sub)
            ?? principal.FindFirstValue(ClaimTypes.NameIdentifier);

        return int.TryParse(value, out var userId) ? userId : null;
    }
}
