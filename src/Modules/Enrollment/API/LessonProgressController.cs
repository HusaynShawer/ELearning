using System.Security.Claims;
using ELearning.Catalog.Application;
using ELearning.Enrollment.Application;
using ELearning.SharedKernel.Application.Exceptions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LessonProgressController : ControllerBase
{
    private readonly LessonProgressService _lessonProgressService;
    private readonly EnrollmentService _enrollmentService;

    public LessonProgressController(LessonProgressService lessonProgressService,
                                    EnrollmentService enrollmentService)
    {
        _lessonProgressService = lessonProgressService;
        _enrollmentService = enrollmentService;
    }

    [HttpGet("id")]
    public async Task<ActionResult<LessonProgressDto>> GetLessonProgress(Guid lessonId,Guid enrollmentId)
    {
        Guid studentId = GetCurrentUser();
        var isEnrolled = await _enrollmentService.IsEnrolledByLessonIdAsync(studentId,lessonId);
        if (!isEnrolled)
            return Forbid("you are not enrolled in this course");
        var progress = await _lessonProgressService.GetByLessonId(lessonId,enrollmentId);
        return Ok(progress);
    }

    [HttpPut("")]
    public async Task<ActionResult<LessonProgressDto>> UpdateLessonProgress(LessonProgressDto lessonProgressDto)
    {
        Guid studentId = GetCurrentUser();
        var isEnrolled = await _enrollmentService.IsEnrolledByLessonIdAsync(studentId,lessonProgressDto.LessonId);
        if (!isEnrolled)
            return Forbid("you are not enrolled in this course");
        var progress = await _lessonProgressService.UpdateAsync(lessonProgressDto.LessonId,lessonProgressDto,studentId,false);
        return Ok(progress);
    }


    private Guid GetCurrentUser()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        return Guid.TryParse(userId, out var parsedId)
            ? parsedId : throw new ForbiddenException("not enrolled");
    }
}
