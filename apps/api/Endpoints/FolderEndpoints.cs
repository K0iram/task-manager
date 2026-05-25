using FunctionTodos.Api.Contracts;
using FunctionTodos.Api.Data;
using FunctionTodos.Api.Models;
using FunctionTodos.Api.Services;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace FunctionTodos.Api.Endpoints;

public static class FolderEndpoints
{
    public static RouteGroupBuilder MapFolderEndpoints(this IEndpointRouteBuilder routes)
    {
        var folders = routes.MapGroup("/api/folders")
            .RequireAuthorization();

        folders.MapGet("/", GetFolders);
        folders.MapPost("/", CreateFolder);
        folders.MapPut("/{id:int}", UpdateFolder);
        folders.MapDelete("/{id:int}", DeleteFolder);

        return folders;
    }

    private static async Task<IResult> GetFolders(
        TodosDbContext db,
        ClaimsPrincipal principal)
    {
        var userId = principal.GetUserId();

        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var folders = await db.Folders
            .AsNoTracking()
            .Where(folder => folder.UserId == userId.Value)
            .OrderBy(folder => folder.Name)
            .Select(folder => new FolderDto(
                folder.Id,
                folder.Name,
                folder.Todos.Count,
                folder.CreatedAt))
            .ToListAsync();

        return Results.Ok(folders);
    }

    private static async Task<IResult> CreateFolder(
        CreateFolderRequest request,
        TodosDbContext db,
        ClaimsPrincipal principal)
    {
        var userId = principal.GetUserId();

        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var name = NormalizeName(request.Name);
        var validationError = ValidateName(name);

        if (validationError is not null)
        {
            return Results.BadRequest(new { error = validationError });
        }

        var exists = await db.Folders.AnyAsync(folder =>
            folder.UserId == userId.Value && folder.Name == name);

        if (exists)
        {
            return Results.Conflict(new { error = "A folder with that name already exists." });
        }

        var folder = new TodoFolder
        {
            UserId = userId.Value,
            Name = name,
            CreatedAt = DateTime.UtcNow
        };

        db.Folders.Add(folder);
        await db.SaveChangesAsync();

        return Results.Created($"/api/folders/{folder.Id}", new FolderDto(
            folder.Id,
            folder.Name,
            0,
            folder.CreatedAt));
    }

    private static async Task<IResult> UpdateFolder(
        int id,
        UpdateFolderRequest request,
        TodosDbContext db,
        ClaimsPrincipal principal)
    {
        var userId = principal.GetUserId();

        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var folder = await db.Folders.SingleOrDefaultAsync(folder =>
            folder.Id == id && folder.UserId == userId.Value);

        if (folder is null)
        {
            return Results.NotFound();
        }

        var name = NormalizeName(request.Name);
        var validationError = ValidateName(name);

        if (validationError is not null)
        {
            return Results.BadRequest(new { error = validationError });
        }

        var duplicate = await db.Folders.AnyAsync(candidate =>
            candidate.Id != folder.Id && candidate.UserId == userId.Value && candidate.Name == name);

        if (duplicate)
        {
            return Results.Conflict(new { error = "A folder with that name already exists." });
        }

        folder.Name = name;
        await db.SaveChangesAsync();

        var todoCount = await db.Todos.CountAsync(todo => todo.FolderId == folder.Id);

        return Results.Ok(new FolderDto(folder.Id, folder.Name, todoCount, folder.CreatedAt));
    }

    private static async Task<IResult> DeleteFolder(
        int id,
        TodosDbContext db,
        ClaimsPrincipal principal)
    {
        var userId = principal.GetUserId();

        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var folder = await db.Folders.SingleOrDefaultAsync(folder =>
            folder.Id == id && folder.UserId == userId.Value);

        if (folder is null)
        {
            return Results.NotFound();
        }

        await db.Todos
            .Where(todo => todo.UserId == userId.Value && todo.FolderId == folder.Id)
            .ExecuteUpdateAsync(update => update.SetProperty(todo => todo.FolderId, (int?)null));

        db.Folders.Remove(folder);
        await db.SaveChangesAsync();

        return Results.NoContent();
    }

    private static string NormalizeName(string name)
    {
        return name.Trim();
    }

    private static string? ValidateName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            return "Folder name is required.";
        }

        return name.Length > 80 ? "Folder name must be 80 characters or less." : null;
    }
}
