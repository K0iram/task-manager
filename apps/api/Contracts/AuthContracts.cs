namespace FunctionTodos.Api.Contracts;

public sealed record AuthRequest(string Email, string Password);

public sealed record RegisterRequest(string Name, string Username, string Email, string Password);

public sealed record AuthResponse(string Token, UserDto User);

public sealed record UserDto(int Id, string Name, string Username, string Email);

public sealed record UpdateProfileRequest(string Name, string Username, string Email);
