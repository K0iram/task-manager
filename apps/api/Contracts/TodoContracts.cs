namespace FunctionTodos.Api.Contracts;

public sealed record TodoDto(
    int Id,
    string Title,
    string? Description,
    int? FolderId,
    bool IsComplete,
    DateTime CreatedAt,
    DateTime? UpdatedAt);

public sealed record PagedResult<T>(
    IReadOnlyList<T> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);

public sealed record CreateTodoRequest(string Title, string? Description, int? FolderId);

public sealed record UpdateTodoRequest(string? Title, string? Description, int? FolderId, bool? IsComplete);

public sealed record FolderDto(int Id, string Name, int TodoCount, DateTime CreatedAt);

public sealed record CreateFolderRequest(string Name);

public sealed record UpdateFolderRequest(string Name);
