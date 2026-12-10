using Backend.Data;
using Backend.Models;
using Backend.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MySqlConnector;

namespace Backend.Controllers;

[ApiController]
[Authorize]
public abstract class CrudController<T>(AppDbContext db) : ControllerBase where T : class, IEntity
{
    protected readonly AppDbContext Db = db;

    protected abstract IQueryable<object> Query();

    [HttpGet]
    public virtual async Task<IActionResult> List() => Ok(await Query().ToListAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<T>> Get(int id)
    {
        var entity = await Db.Set<T>().FindAsync(id);
        return entity == null ? NotFound() : entity;
    }

    [HttpPost, RequireAccess(PrivilegeAction.Create)]
    public virtual async Task<IActionResult> Create(T input)
    {
        input.Id = 0;
        Db.Set<T>().Add(input);
        return await SaveAsync(() => CreatedAtAction(nameof(Get), new { id = input.Id }, input));
    }

    [HttpPut("{id:int}"), RequireAccess(PrivilegeAction.Update)]
    public virtual async Task<IActionResult> Update(int id, T input)
    {
        var entity = await Db.Set<T>().FindAsync(id);
        if (entity == null) return NotFound(new { message = "Data tidak ditemukan." });
        input.Id = id;
        Db.Entry(entity).CurrentValues.SetValues(input);
        return await SaveAsync(NoContent);
    }

    [HttpDelete("{id:int}"), RequireAccess(PrivilegeAction.Delete)]
    public Task<IActionResult> Delete(int id) => DeleteMany([id]);

    [HttpPost("bulk-delete"), RequireAccess(PrivilegeAction.Delete)]
    public Task<IActionResult> Bulk(BulkDelete req) => DeleteMany(req.Ids);

    private async Task<IActionResult> DeleteMany(List<int> ids)
    {
        var rows = await Db.Set<T>().Where(x => ids.Contains(x.Id)).ToListAsync();
        if (rows.Count == 0) return NotFound(new { message = "Data tidak ditemukan." });
        Db.Set<T>().RemoveRange(rows);
        return await SaveAsync(() => Ok(new { deleted = rows.Count }));
    }

    private async Task<IActionResult> SaveAsync(Func<IActionResult> success)
    {
        try
        {
            await Db.SaveChangesAsync();
            return success();
        }
        catch (DbUpdateException e) when (e.InnerException is MySqlException my)
        {
            var message = my.ErrorCode switch
            {
                MySqlErrorCode.DuplicateKeyEntry => "Data yang sama sudah ada (kode/nama harus unik).",
                MySqlErrorCode.RowIsReferenced or MySqlErrorCode.RowIsReferenced2 =>
                    "Tidak bisa dihapus: data masih dipakai data lain. Tidak ada data yang dihapus.",
                MySqlErrorCode.NoReferencedRow or MySqlErrorCode.NoReferencedRow2 => "Pilihan relasi tidak valid.",
                _ => null,
            };
            if (message == null) throw;
            return Conflict(new { message });
        }
    }
}
