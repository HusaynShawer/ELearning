using System.Security.Claims;
using ELearning.Catalog.Application;
using ELearning.Catalog.Application.Dtos;
using ELearning.Identity.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CourseController : ControllerBase
{
    private readonly CourseService _courseService;

    public CourseController(CourseService courseService)
    {
        _courseService = courseService;
    }

    [Authorize(Policy = "InstructorOrAdmin")]
    [HttpPost("")]
    public async Task<ActionResult<CourseResponseDto>> CreateCourse([FromBody] CourseRequestDto dto)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        var result = await _courseService.CreateAsync(dto, userId.Value, isAdmin);
        return CreatedAtAction(nameof(GetCourseById), new { courseId = result.CourseId }, result);
    }

    [HttpGet("{courseId}")]
    public async Task<ActionResult<CourseResponseDto>> GetCourseById(Guid courseId)
    {
        var result = await _courseService.GetByIdAsync(courseId);
        return Ok(result);
    }

    [HttpGet("")]
    public async Task<ActionResult<IEnumerable<CourseResponseDto>>> GetAllCourses()
    {
        var result = await _courseService.GetAllAsync();
        return Ok(result);
    }

    [Authorize(Policy = "InstructorOrAdmin")]
    [HttpPut("{courseId}")]
    public async Task<ActionResult<CourseResponseDto>> UpdateCourse(
        Guid courseId,
        [FromBody] CourseRequestDto dto)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        var result = await _courseService.UpdateAsync(courseId, dto, userId.Value, isAdmin);
        return Ok(result);
    }

    [Authorize(Policy = "InstructorOrAdmin")]
    [HttpDelete("{courseId}")]
    public async Task<IActionResult> DeleteCourse(Guid courseId)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        await _courseService.DeleteAsync(courseId, userId.Value, isAdmin);
        return NoContent();
    }

    private (Guid? UserId, bool IsAdmin) GetCurrentUser()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        return Guid.TryParse(userId, out var parsedId)
            ? (parsedId, User.IsInRole(Roles.Admin) || User.IsInRole(Roles.Instructor))
            : (null, false);
    }
}
