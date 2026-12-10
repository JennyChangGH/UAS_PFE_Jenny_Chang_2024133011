using Backend.Data;
using Backend.Models;
using Backend.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Authorize]
[Route("api/users"), MenuUrl("/users")]
public class UsersController(AppDbContext db) : ControllerBase
{
    [HttpGet, RequireAccess(PrivilegeAction.Read)]
    public async Task<List<UserView>> List() =>
        await (from u in db.Users
               join r in db.Roles on u.RoleId equals r.Id
               orderby u.Id
               select new UserView(u.Id, u.Username, u.FullName, u.IsActive, r.Id, r.Name)).ToListAsync();

    [HttpPost, RequireAccess(PrivilegeAction.Create)]
    public async Task<IActionResult> Create(UserCreate dto)
    {
        var username = dto.Username.Trim();
        if (username.Length == 0 || dto.Password.Length < 6)
            return BadRequest(new { message = "Username wajib diisi dan password minimal 6 karakter." });
        if (!await db.Roles.AnyAsync(r => r.Id == dto.RoleId))
            return BadRequest(new { message = "Role wajib dipilih." });
        if (await db.Users.AnyAsync(u => u.Username == username))
            return Conflict(new { message = "Username sudah dipakai." });

        db.Users.Add(new AppUser
        {
            Username = username,
            FullName = dto.FullName.Trim(),
            IsActive = dto.IsActive,
            RoleId = dto.RoleId,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
        });
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPut("{id:int}"), RequireAccess(PrivilegeAction.Update)]
    public async Task<IActionResult> Update(int id, UserUpdate dto)
    {
        var u = await db.Users.FindAsync(id);
        if (u == null) return NotFound();
        if (!await db.Roles.AnyAsync(r => r.Id == dto.RoleId))
            return BadRequest(new { message = "Role wajib dipilih." });
        if (id == User.GetUserId())
        {
            if (!dto.IsActive) return BadRequest(new { message = "Tidak bisa menonaktifkan akun sendiri." });
            if (dto.RoleId != u.RoleId) return BadRequest(new { message = "Tidak bisa mengubah role akun sendiri." });
        }

        if (!string.IsNullOrEmpty(dto.Password))
        {
            if (dto.Password.Length < 6) return BadRequest(new { message = "Password minimal 6 karakter." });
            u.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);
        }
        u.FullName = dto.FullName.Trim();
        u.IsActive = dto.IsActive;
        u.RoleId = dto.RoleId;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}"), RequireAccess(PrivilegeAction.Delete)]
    public Task<IActionResult> Delete(int id) => DeleteMany([id]);

    [HttpPost("bulk-delete"), RequireAccess(PrivilegeAction.Delete)]
    public Task<IActionResult> Bulk(BulkDelete req) => DeleteMany(req.Ids);

    private async Task<IActionResult> DeleteMany(List<int> ids)
    {
        if (ids.Contains(User.GetUserId()))
            return BadRequest(new { message = "Tidak bisa menghapus akun sendiri. Tidak ada data yang dihapus." });
        if (await db.Sales.AnyAsync(s => ids.Contains(s.UserId)))
            return Conflict(new { message = "User yang sudah punya transaksi tidak bisa dihapus (nonaktifkan saja)." });

        var users = await db.Users.Where(u => ids.Contains(u.Id)).ToListAsync();
        if (users.Count == 0) return NotFound();
        db.Users.RemoveRange(users);
        await db.SaveChangesAsync();
        return Ok(new { deleted = users.Count });
    }
}
