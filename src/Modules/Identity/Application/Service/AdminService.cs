using ELearning.Identity.Domain;
using ELearning.SharedKernel.Application.Exceptions;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Identity.Application.Service;

public class AdminService
{
    private readonly UserManager<ApplicationUser> _userManager;

    public AdminService(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task EditRole(string email)
    {
        var user = await _userManager.FindByEmailAsync(email);

        if (user is null)
            throw new NotFoundException("User not found.");

        var currentRoles = await _userManager.GetRolesAsync(user);

        var removeResult = await _userManager.RemoveFromRolesAsync(user, currentRoles);

        if (!removeResult.Succeeded)
            throw new ApplicationException("Failed to remove current roles.");

        var addResult = await _userManager.AddToRoleAsync(user, "Instructor");

        if (!addResult.Succeeded)
            throw new ApplicationException("Failed to assign Instructor role.");
    }
}
