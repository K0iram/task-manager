using FunctionTodos.Api.Contracts;
using FunctionTodos.Api.Data;
using FunctionTodos.Api.Models;
using FunctionTodos.Api.Services;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace FunctionTodos.Api.Endpoints;

public static class AuthEndpoints
{
    public static RouteGroupBuilder MapAuthEndpoints(this IEndpointRouteBuilder routes)
    {
        var auth = routes.MapGroup("/api/auth");

        auth.MapPost("/register", Register);
        auth.MapPost("/login", Login);
        auth.MapGet("/me", Me).RequireAuthorization();
        auth.MapPut("/me", UpdateProfile).RequireAuthorization();

        return auth;
    }

    private static async Task<IResult> Register(
        RegisterRequest request,
        TodosDbContext db,
        PasswordService passwords,
        AuthTokenService tokens)
    {
        var normalizedEmail = NormalizeEmail(request.Email);
        var normalizedUsername = NormalizeUsername(request.Username);
        var validationError = ValidateAuthRequest(normalizedEmail, request.Password)
            ?? ValidateProfile(request.Name, normalizedUsername, normalizedEmail);

        if (validationError is not null)
        {
            return Results.BadRequest(new { error = validationError });
        }

        var emailExists = await db.Users.AnyAsync(user => user.Email == normalizedEmail);

        if (emailExists)
        {
            return Results.Conflict(new { error = "An account already exists for that email." });
        }

        var usernameExists = await db.Users.AnyAsync(user => user.Username == normalizedUsername);

        if (usernameExists)
        {
            return Results.Conflict(new { error = "An account already exists for that username." });
        }

        var hashedPassword = passwords.HashPassword(request.Password);
        var user = new User
        {
            Name = request.Name.Trim(),
            Username = normalizedUsername,
            Email = normalizedEmail,
            PasswordHash = hashedPassword.Hash,
            PasswordSalt = hashedPassword.Salt,
            CreatedAt = DateTime.UtcNow
        };

        db.Users.Add(user);
        await db.SaveChangesAsync();

        return Results.Created($"/api/users/{user.Id}", ToAuthResponse(user, tokens));
    }

    private static async Task<IResult> Login(
        AuthRequest request,
        TodosDbContext db,
        PasswordService passwords,
        AuthTokenService tokens)
    {
        var normalizedEmail = NormalizeEmail(request.Email);
        var user = await db.Users.SingleOrDefaultAsync(user => user.Email == normalizedEmail);

        if (user is null || !passwords.VerifyPassword(request.Password, user.PasswordHash, user.PasswordSalt))
        {
            return Results.Unauthorized();
        }

        return Results.Ok(ToAuthResponse(user, tokens));
    }

    private static async Task<IResult> Me(ClaimsPrincipal principal, TodosDbContext db)
    {
        var userId = principal.GetUserId();

        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var user = await db.Users.FindAsync(userId.Value);

        return user is null ? Results.Unauthorized() : Results.Ok(ToUserDto(user));
    }

    private static async Task<IResult> UpdateProfile(
        UpdateProfileRequest request,
        TodosDbContext db,
        ClaimsPrincipal principal,
        AuthTokenService tokens)
    {
        var userId = principal.GetUserId();

        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var user = await db.Users.FindAsync(userId.Value);

        if (user is null)
        {
            return Results.Unauthorized();
        }

        var normalizedEmail = NormalizeEmail(request.Email);
        var normalizedUsername = NormalizeUsername(request.Username);
        var validationError = ValidateProfile(request.Name, normalizedUsername, normalizedEmail);

        if (validationError is not null)
        {
            return Results.BadRequest(new { error = validationError });
        }

        var duplicateEmail = await db.Users.AnyAsync(candidate =>
            candidate.Id != user.Id && candidate.Email == normalizedEmail);

        if (duplicateEmail)
        {
            return Results.Conflict(new { error = "An account already exists for that email." });
        }

        var duplicateUsername = await db.Users.AnyAsync(candidate =>
            candidate.Id != user.Id && candidate.Username == normalizedUsername);

        if (duplicateUsername)
        {
            return Results.Conflict(new { error = "An account already exists for that username." });
        }

        user.Name = request.Name.Trim();
        user.Username = normalizedUsername;
        user.Email = normalizedEmail;
        await db.SaveChangesAsync();

        return Results.Ok(ToAuthResponse(user, tokens));
    }

    private static AuthResponse ToAuthResponse(User user, AuthTokenService tokens)
    {
        return new AuthResponse(
            tokens.CreateToken(user.Id, user.Email),
            ToUserDto(user));
    }

    private static UserDto ToUserDto(User user)
    {
        return new UserDto(user.Id, user.Name, user.Username, user.Email);
    }

    private static string NormalizeEmail(string email)
    {
        return email.Trim().ToLowerInvariant();
    }

    private static string NormalizeUsername(string username)
    {
        return username.Trim().ToLowerInvariant();
    }

    private static string? ValidateAuthRequest(string email, string password)
    {
        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@'))
        {
            return "A valid email is required.";
        }

        if (password.Length < 8)
        {
            return "Password must be at least 8 characters.";
        }

        return null;
    }

    private static string? ValidateProfile(string name, string username, string email)
    {
        if (string.IsNullOrWhiteSpace(name) || name.Trim().Length > 120)
        {
            return "Name is required and must be 120 characters or less.";
        }

        if (string.IsNullOrWhiteSpace(username) || username.Length is < 3 or > 40)
        {
            return "Username must be between 3 and 40 characters.";
        }

        if (!username.All(character => char.IsLetterOrDigit(character) || character is '-' or '_'))
        {
            return "Username can only contain letters, numbers, hyphens, and underscores.";
        }

        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@'))
        {
            return "A valid email is required.";
        }

        return null;
    }
}
