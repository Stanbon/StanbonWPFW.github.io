using System.Reflection;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Routing;
using PortfolioApi.Controllers;
using PortfolioApi.Services;
using Xunit;


namespace PortfolioApi.Tests.Controllers;

public class CrudRouteMetadataTests
{
    [Theory]
    [InlineData(typeof(ProjectsController), "api/projects")]
    [InlineData(typeof(BlogpostsController), "api/blogposts")]
    public void CrudController_HasExpectedBaseRoute(Type controllerType, string expectedRoute)
    {
        // Arrange
        var route = controllerType.GetCustomAttribute<RouteAttribute>();

        // Act
        var actualRoute = route?.Template;

        // Assert
        Assert.Equal(expectedRoute, actualRoute);
    }

    [Theory]
    [InlineData(typeof(ProjectsController), nameof(ProjectsController.GetAll), typeof(HttpGetAttribute), null, true)]
    [InlineData(typeof(ProjectsController), nameof(ProjectsController.GetById), typeof(HttpGetAttribute), "{id:int}", true)]
    [InlineData(typeof(ProjectsController), nameof(ProjectsController.Create), typeof(HttpPostAttribute), null, false)]
    [InlineData(typeof(ProjectsController), nameof(ProjectsController.Update), typeof(HttpPutAttribute), "{id:int}", false)]
    [InlineData(typeof(ProjectsController), nameof(ProjectsController.Delete), typeof(HttpDeleteAttribute), "{id:int}", false)]
    [InlineData(typeof(BlogpostsController), nameof(BlogpostsController.GetAll), typeof(HttpGetAttribute), null, true)]
    [InlineData(typeof(BlogpostsController), nameof(BlogpostsController.GetById), typeof(HttpGetAttribute), "{id:int}", true)]
    [InlineData(typeof(BlogpostsController), nameof(BlogpostsController.Create), typeof(HttpPostAttribute), null, false)]
    [InlineData(typeof(BlogpostsController), nameof(BlogpostsController.Update), typeof(HttpPutAttribute), "{id:int}", false)]
    [InlineData(typeof(BlogpostsController), nameof(BlogpostsController.Delete), typeof(HttpDeleteAttribute), "{id:int}", false)]
    public void CrudAction_HasExpectedHttpAndAuthorizationMetadata(
        Type controllerType, string actionName, Type httpAttributeType, string? expectedTemplate, bool isAnonymous)
    {
        // Arrange
        var method = controllerType.GetMethod(actionName)!;

        // Act
        var httpAttribute = method.GetCustomAttributes().Single(attribute => attribute.GetType() == httpAttributeType) as HttpMethodAttribute;
        var allowAnonymous = method.GetCustomAttribute<AllowAnonymousAttribute>();
        var authorize = method.GetCustomAttribute<AuthorizeAttribute>();

        // Assert
        Assert.Equal(expectedTemplate, httpAttribute!.Template);
        if (isAnonymous)
            Assert.NotNull(allowAnonymous);
        else
            Assert.Equal("ContentWrite", authorize!.Policy);
    }
}
