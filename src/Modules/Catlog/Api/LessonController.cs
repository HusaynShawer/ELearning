using System.Security.Claims;
using ELearning.Catalog.Application;
using ELearning.Catalog.Application.Dtos;
using ELearning.Identity.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LessonController : ControllerBase
{
    private readonly LessonService _lessonService;

    public LessonController(LessonService lessonService)
    {
        _lessonService = lessonService;
    }

    [HttpPost("")]
    [Authorize(Policy = "InstructorOrAdmin")]
    public async Task<ActionResult<LessonDto>> AddLesson(LessonDto lessonDto)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        var lesson = await _lessonService.CreateAsync(lessonDto, userId.Value, isAdmin);
        return Ok(lesson);
    }

    [HttpGet("")]
    public async Task<ActionResult<IEnumerable<LessonDto>>> GetAll(Guid sectionId)
    {
        var lessons = await _lessonService.GetBySectionIdAsync(sectionId);

        if (!await CanManageSectionAsync(sectionId))
        {
            foreach (var lesson in lessons)
                lesson.ContentUrl = null;
        }

        return Ok(lessons);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<LessonDto>> GetById(Guid id)
    {
        var lesson = await _lessonService.GetByIdAsync(id);

        if (!await CanManageSectionAsync(lesson.SectionId))
            lesson.ContentUrl = null;

        return Ok(lesson);
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "InstructorOrAdmin")]
    public async Task<ActionResult<LessonDto>> UpdateLesson(Guid id, LessonDto lessonDto)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        var lesson = await _lessonService.UpdateAsync(id, lessonDto, userId.Value, isAdmin);
        return Ok(lesson);
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "InstructorOrAdmin")]
    public async Task<IActionResult> DeleteLesson(Guid id)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        await _lessonService.DeleteAsync(id, userId.Value, isAdmin);
        return NoContent();
    }

    [HttpPost("{id}/video")]
    [Consumes("multipart/form-data")]
    [Authorize(Policy = "InstructorOrAdmin")]
    public async Task<IActionResult> UploadVideo(
        Guid id,
        IFormFile video,
        CancellationToken cancellationToken)
    {
        var (userId, isAdmin) = GetCurrentUser();
        if (userId is null)
            return Forbid();

        await _lessonService.UploadVideoAsync(
            id,
            userId.Value,
            isAdmin,
            video,
            cancellationToken
        );

        return Ok(new
        {
            Message = "Video uploaded successfully"
        });
    }

    private async Task<bool> CanManageSectionAsync(Guid sectionId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userId, out var parsedId))
            return false;

        if (User.IsInRole(Roles.Admin))
            return true;

        var course = await _lessonService.GetCourseBySectionIdAsync(sectionId);
        return course.InstructorId == parsedId;
    }

    private (Guid? UserId, bool IsAdmin) GetCurrentUser()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        return Guid.TryParse(userId, out var parsedId)
            ? (parsedId, User.IsInRole(Roles.Admin) || User.IsInRole(Roles.Instructor))
            : (null, false);
    }
}
