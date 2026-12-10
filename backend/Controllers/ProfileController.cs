using Backend.Data;
using Backend.Models;
using Backend.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController, Authorize, Route("api/profile")]
public class ProfileController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var me = await (
            from u in db.Users
            join r in db.Roles on u.RoleId equals r.Id
            where u.Id == User.GetUserId()
            select new { u.Id, u.Username, u.FullName, RoleName = r.Name, RoleDescription = r.Description }
        ).FirstOrDefaultAsync();
        return me == null ? NotFound() : Ok(me);
    }

    [HttpPut]
    public async Task<IActionResult> Update(ProfileUpdate req)
    {
        var name = req.FullName?.Trim() ?? "";
        if (name.Length == 0) return BadRequest(new { message = "Nama lengkap wajib diisi." });
        if (name.Length > 150) return BadRequest(new { message = "Nama lengkap maksimal 150 karakter." });

        var user = await db.Users.FindAsync(User.GetUserId());
        if (user == null) return NotFound();
        user.FullName = name;
        await db.SaveChangesAsync();
        return Ok(new UserInfo(user.Id, user.Username, user.FullName));
    }

    [HttpPut("password")]
    public async Task<IActionResult> ChangePassword(PasswordChange req)
    {
        var user = await db.Users.FindAsync(User.GetUserId());
        if (user == null) return NotFound();
        if (!BCrypt.Net.BCrypt.Verify(req.CurrentPassword ?? "", user.PasswordHash))
            return BadRequest(new { message = "Password saat ini salah." });
        if ((req.NewPassword ?? "").Length < 6)
            return BadRequest(new { message = "Password baru minimal 6 karakter." });

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.NewPassword);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
