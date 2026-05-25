using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

namespace FunctionTodos.Api.Tests;

public sealed class ApiTestClient(HttpClient client)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task<AuthSession> RegisterAsync(
        string email,
        string username,
        string name = "Test User",
        string password = "password123")
    {
        var response = await client.PostAsJsonAsync("/api/auth/register", new
        {
            name,
            username,
            email,
            password
        });

        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<AuthSession>(JsonOptions))!;
    }

    public async Task<TodoDto> CreateTodoAsync(
        string token,
        string title,
        string? description = null,
        int? folderId = null)
    {
        var response = await SendWithTokenAsync(HttpMethod.Post, "/api/todos", token, new
        {
            title,
            description,
            folderId
        });

        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<TodoDto>(JsonOptions))!;
    }

    public async Task<FolderDto> CreateFolderAsync(string token, string name)
    {
        var response = await SendWithTokenAsync(HttpMethod.Post, "/api/folders", token, new { name });

        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<FolderDto>(JsonOptions))!;
    }

    public async Task<HttpResponseMessage> SendWithTokenAsync(
        HttpMethod method,
        string path,
        string token,
        object? body = null)
    {
        var request = new HttpRequestMessage(method, path);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

        if (body is not null)
        {
            request.Content = JsonContent.Create(body);
        }

        return await client.SendAsync(request);
    }

    public static async Task<T> ReadAsync<T>(HttpResponseMessage response)
    {
        return (await response.Content.ReadFromJsonAsync<T>(JsonOptions))!;
    }
}

public sealed record AuthSession(string Token, UserDto User);

public sealed record UserDto(int Id, string Name, string Username, string Email);

public sealed record TodoDto(
    int Id,
    string Title,
    string? Description,
    int? FolderId,
    bool IsComplete,
    DateTime CreatedAt,
    DateTime? UpdatedAt);

public sealed record FolderDto(int Id, string Name, int TodoCount, DateTime CreatedAt);

public sealed record PagedResult<T>(
    IReadOnlyList<T> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);
