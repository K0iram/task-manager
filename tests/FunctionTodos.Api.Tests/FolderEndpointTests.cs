using System.Net;

namespace FunctionTodos.Api.Tests;

public sealed class FolderEndpointTests
{
    [Fact]
    public async Task Folders_AreScopedToAuthenticatedUserAndCountOwnedTodos()
    {
        using var factory = new FunctionTodosApiFactory();
        using var client = factory.CreateClient();
        var api = new ApiTestClient(client);
        var owner = await api.RegisterAsync("owner@example.com", "owner_user");
        var other = await api.RegisterAsync("other@example.com", "other_user");
        var folder = await api.CreateFolderAsync(owner.Token, "Work");
        await api.CreateTodoAsync(owner.Token, "Folder task", folderId: folder.Id);

        var ownerFoldersResponse = await api.SendWithTokenAsync(HttpMethod.Get, "/api/folders", owner.Token);
        var otherFoldersResponse = await api.SendWithTokenAsync(HttpMethod.Get, "/api/folders", other.Token);

        ownerFoldersResponse.EnsureSuccessStatusCode();
        otherFoldersResponse.EnsureSuccessStatusCode();
        var ownerFolders = await ApiTestClient.ReadAsync<List<FolderDto>>(ownerFoldersResponse);
        var otherFolders = await ApiTestClient.ReadAsync<List<FolderDto>>(otherFoldersResponse);

        var ownerFolder = Assert.Single(ownerFolders);
        Assert.Equal("Work", ownerFolder.Name);
        Assert.Equal(1, ownerFolder.TodoCount);
        Assert.Empty(otherFolders);
    }

    [Fact]
    public async Task CreateFolder_RejectsDuplicateNamesPerUser()
    {
        using var factory = new FunctionTodosApiFactory();
        using var client = factory.CreateClient();
        var api = new ApiTestClient(client);
        var user = await api.RegisterAsync("person@example.com", "person_user");
        await api.CreateFolderAsync(user.Token, "Work");

        var duplicate = await api.SendWithTokenAsync(HttpMethod.Post, "/api/folders", user.Token, new
        {
            name = "Work"
        });

        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);
    }

    [Fact]
    public async Task DeleteFolder_UnfilesOwnedTodos()
    {
        using var factory = new FunctionTodosApiFactory();
        using var client = factory.CreateClient();
        var api = new ApiTestClient(client);
        var user = await api.RegisterAsync("person@example.com", "person_user");
        var folder = await api.CreateFolderAsync(user.Token, "Work");
        var todo = await api.CreateTodoAsync(user.Token, "Folder task", folderId: folder.Id);

        var deleteResponse = await api.SendWithTokenAsync(
            HttpMethod.Delete,
            $"/api/folders/{folder.Id}",
            user.Token);
        var todoResponse = await api.SendWithTokenAsync(HttpMethod.Get, $"/api/todos/{todo.Id}", user.Token);

        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);
        todoResponse.EnsureSuccessStatusCode();
        var updatedTodo = await ApiTestClient.ReadAsync<TodoDto>(todoResponse);
        Assert.Null(updatedTodo.FolderId);
    }
}
