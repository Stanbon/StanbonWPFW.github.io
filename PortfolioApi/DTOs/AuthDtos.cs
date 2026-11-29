using System.ComponentModel.DataAnnotations;

namespace PortfolioApi.DTOs;

public class RegisterDto
{
    [Required, EmailAddress]
    public string Email { get; init; } = string.Empty;

    [Required, StringLength(100, MinimumLength = 8)]
    public string Password { get; init; } = string.Empty;
}

public class LoginDto
{
    [Required, EmailAddress]
    public string Email { get; init; } = string.Empty;

    [Required]
    public string Password { get; init; } = string.Empty;
}

public record UserResponseDto(string Id, string Email, IReadOnlyList<string> Rollen);
