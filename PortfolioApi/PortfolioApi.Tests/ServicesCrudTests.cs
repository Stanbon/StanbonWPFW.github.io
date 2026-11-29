using Microsoft.EntityFrameworkCore;
using PortfolioApi.Data;
using PortfolioApi.DTOs;
using PortfolioApi.Models;
using PortfolioApi.Services;
using Xunit;


namespace PortfolioApi.Tests.Services;

public class ProjectServiceTests
{
    [Fact]
    public async Task GetAllAsync_ReturnsProjectsSortedByDateDescending()
    {
        // Arrange
        await using var db = CreateContext();
        db.Projects.AddRange(Project(1, new DateOnly(2026, 1, 1)), Project(2, new DateOnly(2026, 2, 1)));
        await db.SaveChangesAsync();
        var service = new ProjectService(db);

        // Act
        var result = await service.GetAllAsync();

        // Assert
        Assert.Collection(result,
            first => Assert.Equal(2, first.Id),
            second => Assert.Equal(1, second.Id));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task GetByIdAsync_ReturnsProjectOrNull(bool exists)
    {
        // Arrange
        await using var db = CreateContext();
        if (exists) db.Projects.Add(Project(1, new DateOnly(2026, 1, 1)));
        await db.SaveChangesAsync();
        var service = new ProjectService(db);

        // Act
        var result = await service.GetByIdAsync(1);

        // Assert
        if (exists)
        {
            Assert.NotNull(result);
            Assert.Equal("Titel 1", result.Titel);
        }
        else
        {
            Assert.Null(result);
        }
    }

    [Fact]
    public async Task CreateAsync_PersistsAndReturnsEveryProjectField()
    {
        // Arrange
        await using var db = CreateContext();
        var service = new ProjectService(db);
        var dto = new CreateProjectDto
        {
            Titel = "Nieuw", Beschrijving = "Beschrijving", Categorie = "Web",
            Datum = new DateOnly(2026, 3, 1), AfbeeldingUrl = "nieuw.jpg", AfbeeldingAlt = "Alternatief", Zelfvoldoening = 4
        };

        // Act
        var result = await service.CreateAsync(dto);

        // Assert
        var stored = await db.Projects.SingleAsync();
        Assert.Equal(stored.Id, result.Id);
        Assert.Equal((dto.Titel, dto.Beschrijving, dto.Categorie, dto.Datum, dto.AfbeeldingUrl, dto.AfbeeldingAlt, dto.Zelfvoldoening),
            (result.Titel, result.Beschrijving, result.Categorie, result.Datum, result.AfbeeldingUrl, result.AfbeeldingAlt, result.Zelfvoldoening));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task UpdateAsync_UpdatesExistingProjectOrReturnsFalse(bool exists)
    {
        // Arrange
        await using var db = CreateContext();
        if (exists) db.Projects.Add(Project(1, new DateOnly(2026, 1, 1)));
        await db.SaveChangesAsync();
        var service = new ProjectService(db);
        var dto = new UpdateProjectDto
        {
            Titel = "Aangepast", Beschrijving = "Nieuwe beschrijving", Categorie = "App",
            Datum = new DateOnly(2026, 4, 1), AfbeeldingUrl = "aangepast.jpg", AfbeeldingAlt = "Nieuwe alt", Zelfvoldoening = 3
        };

        // Act
        var result = await service.UpdateAsync(1, dto);

        // Assert
        Assert.Equal(exists, result);
        if (exists)
        {
            var stored = await db.Projects.SingleAsync();
            Assert.Equal((dto.Titel, dto.Beschrijving, dto.Categorie, dto.Datum, dto.AfbeeldingUrl, dto.AfbeeldingAlt, dto.Zelfvoldoening),
                (stored.Titel, stored.Beschrijving, stored.Categorie, stored.Datum, stored.AfbeeldingUrl, stored.AfbeeldingAlt, stored.Zelfvoldoening));
        }
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task DeleteAsync_DeletesExistingProjectOrReturnsFalse(bool exists)
    {
        // Arrange
        await using var db = CreateContext();
        if (exists) db.Projects.Add(Project(1, new DateOnly(2026, 1, 1)));
        await db.SaveChangesAsync();
        var service = new ProjectService(db);

        // Act
        var result = await service.DeleteAsync(1);

        // Assert
        Assert.Equal(exists, result);
        Assert.Equal(0, await db.Projects.CountAsync());
    }

    private static PortfolioDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<PortfolioDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    private static Project Project(int id, DateOnly datum) => new()
    {
        Id = id, Titel = $"Titel {id}", Beschrijving = "Beschrijving", Categorie = "Categorie",
        Datum = datum, AfbeeldingUrl = "image.jpg", AfbeeldingAlt = "Alt", Zelfvoldoening = 5
    };
}

public class BlogpostServiceTests
{
    [Fact]
    public async Task GetAllAsync_ReturnsBlogpostsSortedByPublicationDateDescending()
    {
        // Arrange
        await using var db = CreateContext();
        db.Blogposts.AddRange(Blogpost(1, new DateOnly(2026, 1, 1)), Blogpost(2, new DateOnly(2026, 2, 1)));
        await db.SaveChangesAsync();
        var service = new BlogpostService(db);

        // Act
        var result = await service.GetAllAsync();

        // Assert
        Assert.Collection(result,
            first => Assert.Equal(2, first.Id),
            second => Assert.Equal(1, second.Id));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task GetByIdAsync_ReturnsBlogpostOrNull(bool exists)
    {
        // Arrange
        await using var db = CreateContext();
        if (exists) db.Blogposts.Add(Blogpost(1, new DateOnly(2026, 1, 1)));
        await db.SaveChangesAsync();
        var service = new BlogpostService(db);

        // Act
        var result = await service.GetByIdAsync(1);

        // Assert
        if (exists)
        {
            Assert.NotNull(result);
            Assert.Equal("Titel 1", result.Titel);
        }
        else
        {
            Assert.Null(result);
        }
    }

    [Fact]
    public async Task CreateAsync_PersistsAndReturnsEveryBlogpostField()
    {
        // Arrange
        await using var db = CreateContext();
        var service = new BlogpostService(db);
        var dto = new CreateBlogpostDto { Titel = "Nieuw", Inhoud = "Tekst", Publicatiedatum = new DateOnly(2026, 3, 1) };

        // Act
        var result = await service.CreateAsync(dto);

        // Assert
        var stored = await db.Blogposts.SingleAsync();
        Assert.Equal(stored.Id, result.Id);
        Assert.Equal((dto.Titel, dto.Inhoud, dto.Publicatiedatum), (result.Titel, result.Inhoud, result.Publicatiedatum));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task UpdateAsync_UpdatesExistingBlogpostOrReturnsFalse(bool exists)
    {
        // Arrange
        await using var db = CreateContext();
        if (exists) db.Blogposts.Add(Blogpost(1, new DateOnly(2026, 1, 1)));
        await db.SaveChangesAsync();
        var service = new BlogpostService(db);
        var dto = new UpdateBlogpostDto { Titel = "Aangepast", Inhoud = "Nieuwe tekst", Publicatiedatum = new DateOnly(2026, 4, 1) };

        // Act
        var result = await service.UpdateAsync(1, dto);

        // Assert
        Assert.Equal(exists, result);
        if (exists)
        {
            var stored = await db.Blogposts.SingleAsync();
            Assert.Equal((dto.Titel, dto.Inhoud, dto.Publicatiedatum), (stored.Titel, stored.Inhoud, stored.Publicatiedatum));
        }
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task DeleteAsync_DeletesExistingBlogpostOrReturnsFalse(bool exists)
    {
        // Arrange
        await using var db = CreateContext();
        if (exists) db.Blogposts.Add(Blogpost(1, new DateOnly(2026, 1, 1)));
        await db.SaveChangesAsync();
        var service = new BlogpostService(db);

        // Act
        var result = await service.DeleteAsync(1);

        // Assert
        Assert.Equal(exists, result);
        Assert.Equal(0, await db.Blogposts.CountAsync());
    }

    private static PortfolioDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<PortfolioDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    private static Blogpost Blogpost(int id, DateOnly date) =>
        new() { Id = id, Titel = $"Titel {id}", Inhoud = "Inhoud", Publicatiedatum = date };
}
