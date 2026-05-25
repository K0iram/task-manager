using System.Net;

namespace FunctionTodos.Api.Tests;

public sealed class InfrastructureTests
{
    [Fact]
    public async Task CorsPreflight_AllowsConfiguredLocalFrontend()
    {
        using var factory = new FunctionTodosApiFactory();
        using var client = factory.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Options, "/api/todos");
        request.Headers.Add("Origin", "http://localhost:3000");
        request.Headers.Add("Access-Control-Request-Method", "GET");

        var response = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.True(response.Headers.TryGetValues("Access-Control-Allow-Origin", out var origins));
        Assert.Contains("http://localhost:3000", origins);
    }
}
