using System.Net;

namespace FunctionTodos.Api.Tests;

public sealed class TodoEndpointTests
{
    [Fact]
    public async Task Todos_AreScopedToAuthenticatedUser()
    {
        using var factory = new FunctionTodosApiFactory();
        using var client = factory.CreateClient();
        var api = new ApiTestClient(client);
        var owner = await api.RegisterAsync("owner@example.com", "owner_user");
        var other = await api.RegisterAsync("other@example.com", "other_user");
        var ownerTodo = await api.CreateTodoAsync(owner.Token, "Private task");

        var otherListResponse = await api.SendWithTokenAsync(HttpMethod.Get, "/api/todos", other.Token);
        otherListResponse.EnsureSuccessStatusCode();
        var otherList = await ApiTestClient.ReadAsync<PagedResult<TodoDto>>(otherListResponse);
        var otherGetResponse = await api.SendWithTokenAsync(
            HttpMethod.Get,
            $"/api/todos/{ownerTodo.Id}",
            other.Token);

        Assert.Empty(otherList.Items);
        Assert.Equal(0, otherList.TotalCount);
        Assert.Equal(HttpStatusCode.NotFound, otherGetResponse.StatusCode);
    }

    [Fact]
    public async Task CreateTodo_RejectsMissingTitleAndForeignFolder()
    {
        using var factory = new FunctionTodosApiFactory();
        using var client = factory.CreateClient();
        var api = new ApiTestClient(client);
        var owner = await api.RegisterAsync("owner@example.com", "owner_user");
        var other = await api.RegisterAsync("other@example.com", "other_user");
        var ownerFolder = await api.CreateFolderAsync(owner.Token, "Owner folder");

        var missingTitle = await api.SendWithTokenAsync(HttpMethod.Post, "/api/todos", owner.Token, new
        {
            title = " ",
            description = "No title"
        });
        var foreignFolder = await api.SendWithTokenAsync(HttpMethod.Post, "/api/todos", other.Token, new
        {
            title = "Wrong folder",
            folderId = ownerFolder.Id
        });

        Assert.Equal(HttpStatusCode.BadRequest, missingTitle.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, foreignFolder.StatusCode);
    }

    [Fact]
    public async Task GetTodos_PaginatesFiltersAndSearches()
    {
        using var factory = new FunctionTodosApiFactory();
        using var client = factory.CreateClient();
        var api = new ApiTestClient(client);
        var user = await api.RegisterAsync("person@example.com", "person_user");

        for (var index = 1; index <= 12; index++)
        {
            await api.CreateTodoAsync(
                user.Token,
                $"Task {index}",
                index == 7 ? "contains needle" : null);
        }

        var first = await api.CreateTodoAsync(user.Token, "Completed one");
        var second = await api.CreateTodoAsync(user.Token, "Completed two");
        await api.SendWithTokenAsync(HttpMethod.Put, $"/api/todos/{first.Id}", user.Token, new { isComplete = true });
        await api.SendWithTokenAsync(HttpMethod.Put, $"/api/todos/{second.Id}", user.Token, new { isComplete = true });

        var pageResponse = await api.SendWithTokenAsync(HttpMethod.Get, "/api/todos?page=1&pageSize=10", user.Token);
        var completedResponse = await api.SendWithTokenAsync(
            HttpMethod.Get,
            "/api/todos?status=completed&page=1&pageSize=10",
            user.Token);
        var searchResponse = await api.SendWithTokenAsync(
            HttpMethod.Get,
            "/api/todos?search=needle&page=1&pageSize=10",
            user.Token);

        pageResponse.EnsureSuccessStatusCode();
        completedResponse.EnsureSuccessStatusCode();
        searchResponse.EnsureSuccessStatusCode();

        var page = await ApiTestClient.ReadAsync<PagedResult<TodoDto>>(pageResponse);
        var completed = await ApiTestClient.ReadAsync<PagedResult<TodoDto>>(completedResponse);
        var search = await ApiTestClient.ReadAsync<PagedResult<TodoDto>>(searchResponse);

        Assert.Equal(14, page.TotalCount);
        Assert.Equal(2, page.TotalPages);
        Assert.Equal(10, page.Items.Count);
        Assert.Equal(2, completed.TotalCount);
        Assert.All(completed.Items, todo => Assert.True(todo.IsComplete));
        Assert.Single(search.Items);
        Assert.Equal("Task 7", search.Items[0].Title);
    }
}
