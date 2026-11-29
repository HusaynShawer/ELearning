using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AdminController: ControllerBase
{
    private readonly AdminService _adminService;
    public AdminController(AdminService adminService)
    {
        _adminService = adminService;
    }

    [HttpPatch("")]
    [Authorize(Policy ="AdminOnly")]
    public async Task<ActionResult> UpdateRole(string email)
    {
        await _adminService.EditRole(email);
        return Ok();
    }
}