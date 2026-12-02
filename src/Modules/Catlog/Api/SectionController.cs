using System.Security.Claims;
using ELearning.Catalog.Application;
using ELearning.Catalog.Application.Dtos;
using ELearning.Identity.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SectionController : ControllerBase
{
    private readonly SectionService _sectionService;
    private readonly CourseService _courseService;

    public SectionController(SectionService sectionService, CourseService courseService)
    {
        _sectionService = sectionService;
        _courseService = courseService;
    }

    [HttpGet("")]
    public async Task<ActionResult<IEnumerable<SectionDto>>> GetAll(Guid courseId)
    {
        var sections = await _sectionService.GetByCourseIdAsync(courseId);

        if (!await CanManageCourseAsync(courseId))
        {
            foreach (var section in sections)
                HideLessonContent(section);
        }

        return Ok(sections);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<SectionDto>> GetById(Guid id)
    {
        var section = await _sectionService.GetByIdAsync(id);

        if (!await CanManageCourseAsync(section.CourseId))
            HideLessonContent(section);

        return Ok(section);
    }

    [HttpPost("")]
    [Authorize(Policy = "InstructorOrAdmin")]
    public async Task<ActionResult<SectionDto>> AddSection(SectionDto sectionDto)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        var section = await _sectionService.CreateAsync(sectionDto, userId.Value, isAdmin);
        return Ok(section);
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "InstructorOrAdmin")]
    public async Task<ActionResult<SectionDto>> UpdateSection(Guid id, SectionDto sectionDto)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        var section = await _sectionService.UpdateAsync(id, sectionDto, userId.Value, isAdmin);
        return Ok(section);
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "InstructorOrAdmin")]
    public async Task<IActionResult> DeleteSection(Guid id)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        await _sectionService.DeleteAsync(id, userId.Value, isAdmin);
        return NoContent();
    }

    private async Task<bool> CanManageCourseAsync(Guid courseId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userId, out var parsedId))
            return false;

        if (User.IsInRole(Roles.Admin) || User.IsInRole(Roles.Instructor))
            return true;

        return await _courseService.IsOwnerAsync(courseId, parsedId);
    }

    private static void HideLessonContent(SectionDto section)
    {
        foreach (var lesson in section.Lessons)
            lesson.ContentUrl = null;
    }

    private (Guid? UserId, bool IsAdmin) GetCurrentUser()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        return Guid.TryParse(userId, out var parsedId)
            ? (parsedId, User.IsInRole(Roles.Admin) || User.IsInRole(Roles.Instructor))
            : (null, false);
    }
}
