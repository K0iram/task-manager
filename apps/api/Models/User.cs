namespace FunctionTodos.Api.Models;

public sealed class User
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string Username { get; set; }
    public required string Email { get; set; }
    public required string PasswordHash { get; set; }
    public required string PasswordSalt { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<Todo> Todos { get; set; } = [];
    public List<TodoFolder> Folders { get; set; } = [];
}
