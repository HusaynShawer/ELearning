using System.Security.Claims;
using ELearning.Enrollment.Application;
using ELearning.Enrollment.Domain;
using ELearning.Identity.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class InstructorController : ControllerBase
{
    private readonly InstructorService _instructorService;
    public InstructorController(InstructorService instructorService)
    {
        _instructorService = instructorService;
    }

    [HttpGet("")]
    [Authorize(Policy = "InstructorOrAdmin")]
    public async Task<ActionResult> GetBindingEnrollments()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if(!Guid.TryParse(userId,out var gId))
            return Unauthorized();

        var isAdmin = User.IsInRole(Roles.Admin);
        var enrollments = await _instructorService.GetBindingAllEnrollmentsAsync(gId, isAdmin);
        return Ok(enrollments);
    }

    [HttpGet("/Confirm/{id}")]
    [HttpPatch("/Confirm/{id}")]
    [Authorize(Policy = "InstructorOrAdmin")]
    public async Task<ActionResult> EnrollmentConfirm(
        Guid id,
        [FromQuery] EnrollmentStatus status)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if(!Guid.TryParse(userId,out var gId))
            return Unauthorized();

        var isAdmin = User.IsInRole(Roles.Admin);
        await _instructorService.ConfirmEnrollmentAsync(
            new EnrollmentConfirmDto { Id = id, Status = status },
            gId,
            isAdmin);

        return Ok();
    }
}