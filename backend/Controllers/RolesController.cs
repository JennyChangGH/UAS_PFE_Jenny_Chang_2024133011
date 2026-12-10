using Backend.Data;
using Backend.Models;
using Backend.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[Route("api/roles"), MenuUrl("/roles")]
public class RolesController(AppDbContext db, AccessService access) : CrudController<Role>(db)
{
    private async Task<bool> CanReadRolesAsync()
    {
        var me = User.GetUserId();
        return await access.CanAsync(me, "/roles", PrivilegeAction.Read) || await access.CanAsync(me, "/users", PrivilegeAction.Read);
    }

    [HttpGet]
    public override async Task<IActionResult> List() =>
        User.Identity?.IsAuthenticated != true ? Unauthorized()
        : !await CanReadRolesAsync() ? StatusCode(StatusCodes.Status403Forbidden)
        : await base.List();

    protected override IQueryable<object> Query() =>
        from r in Db.Roles
        orderby r.Id
        select new { r.Id, r.Name, r.Description, UserCount = Db.Users.Count(u => u.RoleId == r.Id) };

    [HttpGet("{id:int}/privileges")]
    public async Task<ActionResult<List<PrivilegeRow>>> Matrix(int id)
    {
        if (User.Identity?.IsAuthenticated != true) return Unauthorized();
        if (!await CanReadRolesAsync()) return StatusCode(StatusCodes.Status403Forbidden);
        if (id != 0 && !await Db.Roles.AnyAsync(r => r.Id == id)) return NotFound();

        var menus = await Db.Menus.Where(m => m.IsActive).OrderBy(m => m.SortOrder).ThenBy(m => m.Id).ToListAsync();
        var privs = await Db.RolePrivileges.Where(p => p.IdRole == id).ToDictionaryAsync(p => p.IdMenu);
        var parents = menus.ToDictionary(m => m.Id);

        return menus
            .Where(m => m.UrlMenu != "#")
            .OrderBy(m => m.ParentId == 0 ? m.SortOrder : parents[m.ParentId].SortOrder)
            .ThenBy(m => m.SortOrder)
            .Select(m =>
            {
                privs.TryGetValue(m.Id, out var p);
                var parent = parents.TryGetValue(m.ParentId, out var pm) ? pm.MenuName : "-";
                return new PrivilegeRow(m.Id, m.MenuName, parent,
                    p?.CanRead ?? false, p?.CanCreate ?? false, p?.CanUpdate ?? false, p?.CanDelete ?? false);
            })
            .ToList();
    }

    [HttpPut("{id:int}/privileges"), RequireAccess(PrivilegeAction.Update)]
    public async Task<IActionResult> Save(int id, List<PrivilegeSave> rows)
    {
        if (!await Db.Roles.AnyAsync(r => r.Id == id)) return NotFound(new { message = "Role tidak ditemukan." });

        var pages = await Db.Menus.Where(m => m.UrlMenu != "#").ToListAsync();
        var valid = pages.Select(m => m.Id).ToHashSet();

        var myRole = await Db.Users.Where(u => u.Id == User.GetUserId()).Select(u => u.RoleId).FirstAsync();
        if (id == myRole)
        {
            var rolesMenu = pages.First(m => m.UrlMenu == "/roles").Id;
            var row = rows.FirstOrDefault(r => r.MenuId == rolesMenu);
            if (row is not { Update: true })
                return BadRequest(new { message = "Role Anda sendiri harus tetap boleh mengubah Manajemen Role." });
        }

        var existing = await Db.RolePrivileges.Where(p => p.IdRole == id).ToDictionaryAsync(p => p.IdMenu);
        foreach (var r in rows.Where(r => valid.Contains(r.MenuId)))
        {
            var read = r.Read || r.Create || r.Update || r.Delete;
            existing.TryGetValue(r.MenuId, out var p);

            if (!read)
            {
                if (p != null) Db.RolePrivileges.Remove(p);
                continue;
            }
            if (p == null)
            {
                p = new RolePrivilege { IdRole = id, IdMenu = r.MenuId };
                Db.RolePrivileges.Add(p);
            }
            p.CanRead = true;
            p.CanCreate = r.Create;
            p.CanUpdate = r.Update;
            p.CanDelete = r.Delete;
        }

        await Db.SaveChangesAsync();
        return NoContent();
    }
}
