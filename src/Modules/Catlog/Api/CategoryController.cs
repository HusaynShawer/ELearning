using System.Security.Claims;
using ELearning.Catalog.Application;
using ELearning.Catalog.Application.Dtos;
using ELearning.Identity.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "AdminOnly")]
public class CategoryEndpoint : ControllerBase
{
    private readonly CategoryService _categoryService;

    public CategoryEndpoint(CategoryService categoryService)
    {
        _categoryService = categoryService;
    }

    [HttpPost("")]
    public async Task<ActionResult<CategoryResponseDto>> Create(CategoryDto cat)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        var category = await _categoryService.CreateAsync(cat, userId.Value, isAdmin);
        return Ok(category);
    }

    [HttpGet("")]
    public async Task<ActionResult<IEnumerable<CategoryResponseDto>>> GetAlls()
    {
        var categories = await _categoryService.GetAllAsync();
        return Ok(categories);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<CategoryResponseDto>> GetById(Guid id)
    {
        var category = await _categoryService.GetByIdAsync(id);
        return Ok(category);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<CategoryResponseDto>> Update(Guid id, CategoryDto cat)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        var category = await _categoryService.UpdateAsync(id, cat, userId.Value, isAdmin);
        return Ok(category);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        await _categoryService.DeleteAsync(id, userId.Value, isAdmin);
        return NoContent();
    }

    private (Guid? UserId, bool IsAdmin) GetCurrentUser()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        return Guid.TryParse(userId, out var parsedId)
            ? (parsedId, User.IsInRole(Roles.Admin))
            : (null, false);
    }
}
