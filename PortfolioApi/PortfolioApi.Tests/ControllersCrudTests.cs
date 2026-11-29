using Microsoft.AspNetCore.Mvc;
using Moq;
using PortfolioApi.Controllers;
using PortfolioApi.DTOs;
using PortfolioApi.Services;
using Xunit;


namespace PortfolioApi.Tests.Controllers;

public class ProjectsControllerTests
{
    [Fact]
    public async Task GetAll_ReturnsOkWithProjects()
    {
        // Arrange
        var expected = new[] { ProjectResponse(1), ProjectResponse(2) };
        var service = new Mock<IProjectService>();
        service.Setup(x => x.GetAllAsync()).ReturnsAsync(expected);
        var controller = new ProjectsController(service.Object);

        // Act
        var result = await controller.GetAll();

        // Assert
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        Assert.Equal(expected, Assert.IsAssignableFrom<IReadOnlyList<ProjectResponseDto>>(ok.Value));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task GetById_ReturnsExpectedStatus(bool exists)
    {
        // Arrange
        var service = new Mock<IProjectService>();
        service.Setup(x => x.GetByIdAsync(42)).ReturnsAsync(exists ? ProjectResponse(42) : null);
        var controller = new ProjectsController(service.Object);

        // Act
        var result = await controller.GetById(42);

        // Assert
        if (exists)
        {
            var ok = Assert.IsType<OkObjectResult>(result.Result);
            Assert.Equal(42, Assert.IsType<ProjectResponseDto>(ok.Value).Id);
        }
        else
        {
            Assert.IsType<NotFoundResult>(result.Result);
        }
    }

    [Fact]
    public async Task Create_ReturnsCreatedAtRouteAndCreatedProject()
    {
        // Arrange
        var dto = CreateProjectDto();
        var service = new Mock<IProjectService>();
        service.Setup(x => x.CreateAsync(dto)).ReturnsAsync(ProjectResponse(7));
        var controller = new ProjectsController(service.Object);

        // Act
        var result = await controller.Create(dto);

        // Assert
        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        Assert.Equal(nameof(ProjectsController.GetById), created.ActionName);
        Assert.Equal(7, created.RouteValues!["id"]);
        Assert.Equal(7, Assert.IsType<ProjectResponseDto>(created.Value).Id);
        service.Verify(x => x.CreateAsync(dto), Times.Once);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Update_ReturnsNoContentOrNotFound(bool updated)
    {
        // Arrange
        var dto = UpdateProjectDto();
        var service = new Mock<IProjectService>();
        service.Setup(x => x.UpdateAsync(7, dto)).ReturnsAsync(updated);
        var controller = new ProjectsController(service.Object);

        // Act
        var result = await controller.Update(7, dto);

        // Assert
        Assert.IsType(updated ? typeof(NoContentResult) : typeof(NotFoundResult), result);
        service.Verify(x => x.UpdateAsync(7, dto), Times.Once);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Delete_ReturnsNoContentOrNotFound(bool deleted)
    {
        // Arrange
        var service = new Mock<IProjectService>();
        service.Setup(x => x.DeleteAsync(7)).ReturnsAsync(deleted);
        var controller = new ProjectsController(service.Object);

        // Act
        var result = await controller.Delete(7);

        // Assert
        Assert.IsType(deleted ? typeof(NoContentResult) : typeof(NotFoundResult), result);
        service.Verify(x => x.DeleteAsync(7), Times.Once);
    }

    private static ProjectResponseDto ProjectResponse(int id) =>
        new(id, "Titel", "Beschrijving", "Categorie", new DateOnly(2026, 1, 1), "image.jpg", "Alt", 5);

    private static CreateProjectDto CreateProjectDto() => new()
    {
        Titel = "Titel", Beschrijving = "Beschrijving", Categorie = "Categorie",
        Datum = new DateOnly(2026, 1, 1), AfbeeldingUrl = "image.jpg", AfbeeldingAlt = "Alt", Zelfvoldoening = 5
    };

    private static UpdateProjectDto UpdateProjectDto() => new()
    {
        Titel = "Nieuwe titel", Beschrijving = "Nieuwe beschrijving", Categorie = "Nieuw",
        Datum = new DateOnly(2026, 2, 1), AfbeeldingUrl = "new.jpg", AfbeeldingAlt = "Nieuw alt", Zelfvoldoening = 4
    };
}

public class BlogpostsControllerTests
{
    [Fact]
    public async Task GetAll_ReturnsOkWithBlogposts()
    {
        // Arrange
        var expected = new[] { BlogpostResponse(1), BlogpostResponse(2) };
        var service = new Mock<IBlogpostService>();
        service.Setup(x => x.GetAllAsync()).ReturnsAsync(expected);
        var controller = new BlogpostsController(service.Object);

        // Act
        var result = await controller.GetAll();

        // Assert
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        Assert.Equal(expected, Assert.IsAssignableFrom<IReadOnlyList<BlogpostResponseDto>>(ok.Value));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task GetById_ReturnsExpectedStatus(bool exists)
    {
        // Arrange
        var service = new Mock<IBlogpostService>();
        service.Setup(x => x.GetByIdAsync(42)).ReturnsAsync(exists ? BlogpostResponse(42) : null);
        var controller = new BlogpostsController(service.Object);

        // Act
        var result = await controller.GetById(42);

        // Assert
        if (exists)
        {
            var ok = Assert.IsType<OkObjectResult>(result.Result);
            Assert.Equal(42, Assert.IsType<BlogpostResponseDto>(ok.Value).Id);
        }
        else
        {
            Assert.IsType<NotFoundResult>(result.Result);
        }
    }

    [Fact]
    public async Task Create_ReturnsCreatedAtRouteAndCreatedBlogpost()
    {
        // Arrange
        var dto = CreateBlogpostDto();
        var service = new Mock<IBlogpostService>();
        service.Setup(x => x.CreateAsync(dto)).ReturnsAsync(BlogpostResponse(7));
        var controller = new BlogpostsController(service.Object);

        // Act
        var result = await controller.Create(dto);

        // Assert
        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        Assert.Equal(nameof(BlogpostsController.GetById), created.ActionName);
        Assert.Equal(7, created.RouteValues!["id"]);
        Assert.Equal(7, Assert.IsType<BlogpostResponseDto>(created.Value).Id);
        service.Verify(x => x.CreateAsync(dto), Times.Once);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Update_ReturnsNoContentOrNotFound(bool updated)
    {
        // Arrange
        var dto = UpdateBlogpostDto();
        var service = new Mock<IBlogpostService>();
        service.Setup(x => x.UpdateAsync(7, dto)).ReturnsAsync(updated);
        var controller = new BlogpostsController(service.Object);

        // Act
        var result = await controller.Update(7, dto);

        // Assert
        Assert.IsType(updated ? typeof(NoContentResult) : typeof(NotFoundResult), result);
        service.Verify(x => x.UpdateAsync(7, dto), Times.Once);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Delete_ReturnsNoContentOrNotFound(bool deleted)
    {
        // Arrange
        var service = new Mock<IBlogpostService>();
        service.Setup(x => x.DeleteAsync(7)).ReturnsAsync(deleted);
        var controller = new BlogpostsController(service.Object);

        // Act
        var result = await controller.Delete(7);

        // Assert
        Assert.IsType(deleted ? typeof(NoContentResult) : typeof(NotFoundResult), result);
        service.Verify(x => x.DeleteAsync(7), Times.Once);
    }

    private static BlogpostResponseDto BlogpostResponse(int id) =>
        new(id, "Titel", "Inhoud", new DateOnly(2026, 1, 1));

    private static CreateBlogpostDto CreateBlogpostDto() =>
        new() { Titel = "Titel", Inhoud = "Inhoud", Publicatiedatum = new DateOnly(2026, 1, 1) };

    private static UpdateBlogpostDto UpdateBlogpostDto() =>
        new() { Titel = "Nieuwe titel", Inhoud = "Nieuwe inhoud", Publicatiedatum = new DateOnly(2026, 2, 1) };
}
