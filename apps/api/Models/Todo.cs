namespace FunctionTodos.Api.Models;

public sealed class Todo
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User? User { get; set; }
    public int? FolderId { get; set; }
    public TodoFolder? Folder { get; set; }
    public required string Title { get; set; }
    public string? Description { get; set; }
    public bool IsComplete { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
