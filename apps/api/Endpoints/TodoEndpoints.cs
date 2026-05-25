using FunctionTodos.Api.Contracts;
using FunctionTodos.Api.Data;
using FunctionTodos.Api.Models;
using FunctionTodos.Api.Services;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace FunctionTodos.Api.Endpoints;

public static class TodoEndpoints
{
    public static RouteGroupBuilder MapTodoEndpoints(this IEndpointRouteBuilder routes)
    {
        var todos = routes.MapGroup("/api/todos")
            .RequireAuthorization();

        todos.MapGet("/", GetTodos);
        todos.MapGet("/{id:int}", GetTodo);
        todos.MapPost("/", CreateTodo);
        todos.MapPut("/{id:int}", UpdateTodo);
        todos.MapDelete("/{id:int}", DeleteTodo);

        return todos;
    }

    private static async Task<IResult> GetTodos(
        string? status,
        string? search,
        int? folderId,
        int? page,
        int? pageSize,
        TodosDbContext db,
        ClaimsPrincipal principal)
    {
        var userId = principal.GetUserId();

        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var query = db.Todos
            .AsNoTracking()
            .Where(todo => todo.UserId == userId.Value);

        query = status?.ToLowerInvariant() switch
        {
            "active" => query.Where(todo => !todo.IsComplete),
            "completed" => query.Where(todo => todo.IsComplete),
            _ => query
        };

        if (folderId.HasValue)
        {
            query = folderId.Value == 0
                ? query.Where(todo => todo.FolderId == null)
                : query.Where(todo => todo.FolderId == folderId.Value);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var normalizedSearch = search.Trim();
            query = query.Where(todo =>
                EF.Functions.Like(todo.Title, $"%{normalizedSearch}%")
                || (todo.Description != null
                    && EF.Functions.Like(todo.Description, $"%{normalizedSearch}%")));
        }

        var requestedPage = Math.Max(page ?? 1, 1);
        var requestedPageSize = pageSize is 10 or 20 or 30 ? pageSize.Value : 10;
        var totalCount = await query.CountAsync();
        var totalPages = Math.Max((int)Math.Ceiling(totalCount / (double)requestedPageSize), 1);
        var currentPage = Math.Min(requestedPage, totalPages);

        var todos = await query
            .OrderBy(todo => todo.IsComplete)
            .ThenByDescending(todo => todo.CreatedAt)
            .Skip((currentPage - 1) * requestedPageSize)
            .Take(requestedPageSize)
            .Select(todo => ToDto(todo))
            .ToListAsync();

        return Results.Ok(new PagedResult<TodoDto>(
            todos,
            currentPage,
            requestedPageSize,
            totalCount,
            totalPages));
    }

    private static async Task<IResult> GetTodo(
        int id,
        TodosDbContext db,
        ClaimsPrincipal principal)
    {
        var userId = principal.GetUserId();

        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var todo = await db.Todos
            .AsNoTracking()
            .Where(todo => todo.Id == id && todo.UserId == userId.Value)
            .Select(todo => ToDto(todo))
            .SingleOrDefaultAsync();

        return todo is null ? Results.NotFound() : Results.Ok(todo);
    }

    private static async Task<IResult> CreateTodo(
        CreateTodoRequest request,
        TodosDbContext db,
        ClaimsPrincipal principal)
    {
        var userId = principal.GetUserId();

        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var validationError = ValidateTitle(request.Title, "Title is required.");

        if (validationError is not null)
        {
            return Results.BadRequest(new { error = validationError });
        }

        validationError = ValidateDescription(request.Description ?? "");

        if (validationError is not null)
        {
            return Results.BadRequest(new { error = validationError });
        }

        var folderId = await ValidateFolderId(request.FolderId, userId.Value, db);

        if (folderId is null && request.FolderId.HasValue && request.FolderId.Value != 0)
        {
            return Results.BadRequest(new { error = "Folder was not found." });
        }

        var todo = new Todo
        {
            UserId = userId.Value,
            FolderId = folderId,
            Title = request.Title.Trim(),
            Description = NormalizeDescription(request.Description),
            IsComplete = false,
            CreatedAt = DateTime.UtcNow
        };

        db.Todos.Add(todo);
        await db.SaveChangesAsync();

        return Results.Created($"/api/todos/{todo.Id}", ToDto(todo));
    }

    private static async Task<IResult> UpdateTodo(
        int id,
        UpdateTodoRequest request,
        TodosDbContext db,
        ClaimsPrincipal principal)
    {
        var userId = principal.GetUserId();

        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var todo = await db.Todos.SingleOrDefaultAsync(todo => todo.Id == id && todo.UserId == userId.Value);

        if (todo is null)
        {
            return Results.NotFound();
        }

        if (request.Title is not null)
        {
            var validationError = ValidateTitle(request.Title, "Title cannot be empty.");

            if (validationError is not null)
            {
                return Results.BadRequest(new { error = validationError });
            }

            todo.Title = request.Title.Trim();
        }

        if (request.Description is not null)
        {
            var validationError = ValidateDescription(request.Description);

            if (validationError is not null)
            {
                return Results.BadRequest(new { error = validationError });
            }

            todo.Description = NormalizeDescription(request.Description);
        }

        if (request.FolderId.HasValue)
        {
            var folderId = await ValidateFolderId(request.FolderId, userId.Value, db);

            if (folderId is null && request.FolderId.Value != 0)
            {
                return Results.BadRequest(new { error = "Folder was not found." });
            }

            todo.FolderId = folderId;
        }

        if (request.IsComplete.HasValue)
        {
            todo.IsComplete = request.IsComplete.Value;
        }

        todo.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        return Results.Ok(ToDto(todo));
    }

    private static async Task<IResult> DeleteTodo(
        int id,
        TodosDbContext db,
        ClaimsPrincipal principal)
    {
        var userId = principal.GetUserId();

        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var todo = await db.Todos.SingleOrDefaultAsync(todo => todo.Id == id && todo.UserId == userId.Value);

        if (todo is null)
        {
            return Results.NotFound();
        }

        db.Todos.Remove(todo);
        await db.SaveChangesAsync();

        return Results.NoContent();
    }

    private static TodoDto ToDto(Todo todo)
    {
        return new TodoDto(
            todo.Id,
            todo.Title,
            todo.Description,
            todo.FolderId,
            todo.IsComplete,
            todo.CreatedAt,
            todo.UpdatedAt);
    }

    private static string? ValidateTitle(string title, string requiredMessage)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            return requiredMessage;
        }

        return title.Trim().Length > 200 ? "Title must be 200 characters or less." : null;
    }

    private static string? ValidateDescription(string description)
    {
        return description.Trim().Length > 1000
            ? "Description must be 1000 characters or less."
            : null;
    }

    private static string? NormalizeDescription(string? description)
    {
        return string.IsNullOrWhiteSpace(description) ? null : description.Trim();
    }

    private static async Task<int?> ValidateFolderId(int? folderId, int userId, TodosDbContext db)
    {
        if (!folderId.HasValue || folderId.Value == 0)
        {
            return null;
        }

        var exists = await db.Folders.AnyAsync(folder =>
            folder.Id == folderId.Value && folder.UserId == userId);

        return exists ? folderId.Value : null;
    }
}
