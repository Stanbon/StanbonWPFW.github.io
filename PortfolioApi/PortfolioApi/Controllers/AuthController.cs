using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using PortfolioApi.DTOs;
using PortfolioApi.Models;
using PortfolioApi.Services;

namespace PortfolioApi.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(
    UserManager<ApplicationUser> userManager,
    SignInManager<ApplicationUser> signInManager) : ControllerBase
{
    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<ActionResult<UserResponseDto>> Register(RegisterDto dto)
    {
        var user = new ApplicationUser { UserName = dto.Email, Email = dto.Email, EmailConfirmed = true };
        var result = await userManager.CreateAsync(user, dto.Password);

        if (!result.Succeeded)
            return BadRequest(new ValidationProblemDetails(
    	result.Errors
        .GroupBy(error => error.Code)
        .ToDictionary(
            group => group.Key,
            group => group.Select(error => error.Description).ToArray()
        )
));

        await userManager.AddToRoleAsync(user, IdentitySeeder.GuestRole);
        return CreatedAtAction(nameof(Register), new UserResponseDto(user.Id, user.Email!, new[] { IdentitySeeder.GuestRole }));
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var user = await userManager.FindByEmailAsync(dto.Email);
        if (user is null)
            return Unauthorized(new { message = "E-mail of wachtwoord is onjuist." });

        var result = await signInManager.PasswordSignInAsync(user, dto.Password, isPersistent: false, lockoutOnFailure: false);
        return result.Succeeded
            ? Ok(new { message = "Ingelogd." })
            : Unauthorized(new { message = "E-mail of wachtwoord is onjuist." });
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await signInManager.SignOutAsync();
        return NoContent();
    }

    [Authorize(Roles = IdentitySeeder.AdminRole)]
    [HttpPut("users/{email}/roles/editor")]
    public async Task<IActionResult> GiveEditorRole(string email)
    {
        var user = await userManager.FindByEmailAsync(email);
        if (user is null)
            return NotFound();

        if (!await userManager.IsInRoleAsync(user, IdentitySeeder.GuestRole))
            return BadRequest(new { message = "Alleen een bestaande Guest kan Editor worden." });

        if (!await userManager.IsInRoleAsync(user, IdentitySeeder.EditorRole))
            await userManager.AddToRoleAsync(user, IdentitySeeder.EditorRole);

        return NoContent();
    }
}
