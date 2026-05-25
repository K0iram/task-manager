namespace FunctionTodos.Api.Models;

public sealed class TodoFolder
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User? User { get; set; }
    public required string Name { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<Todo> Todos { get; set; } = [];
}
