using System.Net;
using System.Net.Http.Json;

namespace FunctionTodos.Api.Tests;

public sealed class AuthEndpointTests
{
    [Fact]
    public async Task Register_Login_And_Me_ReturnJwtAndProfile()
    {
        using var factory = new FunctionTodosApiFactory();
        using var client = factory.CreateClient();
        var api = new ApiTestClient(client);

        var registered = await api.RegisterAsync(
            email: "PERSON@EXAMPLE.COM",
            username: "Person_One",
            name: "  Person One  ");

        Assert.Equal("person@example.com", registered.User.Email);
        Assert.Equal("person_one", registered.User.Username);
        Assert.Equal("Person One", registered.User.Name);
        Assert.Equal(3, registered.Token.Split('.').Length);

        var loginResponse = await client.PostAsJsonAsync("/api/auth/login", new
        {
            email = "person@example.com",
            password = "password123"
        });

        loginResponse.EnsureSuccessStatusCode();
        var loggedIn = await ApiTestClient.ReadAsync<AuthSession>(loginResponse);
        Assert.Equal(3, loggedIn.Token.Split('.').Length);

        var meResponse = await api.SendWithTokenAsync(HttpMethod.Get, "/api/auth/me", loggedIn.Token);
        meResponse.EnsureSuccessStatusCode();
        var me = await ApiTestClient.ReadAsync<UserDto>(meResponse);

        Assert.Equal(registered.User.Id, me.Id);
        Assert.Equal("person@example.com", me.Email);
    }

    [Fact]
    public async Task ProtectedEndpoints_RequireJwt()
    {
        using var factory = new FunctionTodosApiFactory();
        using var client = factory.CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/auth/me")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/folders")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/todos")).StatusCode);
    }

    [Fact]
    public async Task Register_RejectsDuplicateEmailAndUsername()
    {
        using var factory = new FunctionTodosApiFactory();
        using var client = factory.CreateClient();
        var api = new ApiTestClient(client);

        await api.RegisterAsync("first@example.com", "first_user");

        var duplicateEmail = await client.PostAsJsonAsync("/api/auth/register", new
        {
            name = "Second User",
            username = "second_user",
            email = "first@example.com",
            password = "password123"
        });
        var duplicateUsername = await client.PostAsJsonAsync("/api/auth/register", new
        {
            name = "Third User",
            username = "first_user",
            email = "third@example.com",
            password = "password123"
        });

        Assert.Equal(HttpStatusCode.Conflict, duplicateEmail.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, duplicateUsername.StatusCode);
    }

    [Fact]
    public async Task UpdateProfile_RejectsDuplicateEmailAndUsername()
    {
        using var factory = new FunctionTodosApiFactory();
        using var client = factory.CreateClient();
        var api = new ApiTestClient(client);
        var first = await api.RegisterAsync("first@example.com", "first_user");
        var second = await api.RegisterAsync("second@example.com", "second_user");

        var duplicateEmail = await api.SendWithTokenAsync(HttpMethod.Put, "/api/auth/me", second.Token, new
        {
            name = "Second User",
            username = "second_user",
            email = "first@example.com"
        });
        var duplicateUsername = await api.SendWithTokenAsync(HttpMethod.Put, "/api/auth/me", first.Token, new
        {
            name = "First User",
            username = "second_user",
            email = "first@example.com"
        });

        Assert.Equal(HttpStatusCode.Conflict, duplicateEmail.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, duplicateUsername.StatusCode);
    }
}
