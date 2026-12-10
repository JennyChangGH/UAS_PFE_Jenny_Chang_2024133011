using Backend.Data;
using Backend.Models;
using Backend.Security;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Authorize]
[Route("api/sales"), MenuUrl("/sales")]
public class SalesController(AppDbContext db, SaleService sales, AccessService access) : ControllerBase
{
    [HttpGet("settings")]
    public IActionResult Settings() => Ok(new { ppnRate = sales.PpnRate });

    [HttpGet, RequireAccess(PrivilegeAction.Read)]
    public async Task<IActionResult> List() => Ok(await (
        from s in db.Sales
        join c in db.Customers on s.CustomerId equals c.Id
        join city in db.Cities on c.CityId equals city.Id
        join pm in db.PaymentMethods on s.PaymentMethodId equals pm.Id
        join u in db.Users on s.UserId equals u.Id
        orderby s.SaleDate descending, s.Id descending
        select new
        {
            s.Id, s.InvoiceNo, s.SaleDate,
            CustomerName = c.Name, CityName = city.Name,
            PaymentType = pm.Type, CashierName = u.FullName,
            ItemCount = db.SaleItems.Where(i => i.SaleId == s.Id).Sum(i => i.Qty),
            s.Subtotal, s.DiscountAmount, s.PpnAmount, s.Total,
        }).ToListAsync());

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var userId = User.GetUserId();
        if (!await access.CanAsync(userId, "/sales", PrivilegeAction.Read) &&
            !await access.CanAsync(userId, "/pos", PrivilegeAction.Create))
            return StatusCode(403);

        var header = await (
            from s in db.Sales
            join c in db.Customers on s.CustomerId equals c.Id
            join city in db.Cities on c.CityId equals city.Id
            join prov in db.Provinces on city.ProvinceId equals prov.Id
            join pm in db.PaymentMethods on s.PaymentMethodId equals pm.Id
            join u in db.Users on s.UserId equals u.Id
            where s.Id == id
            select new
            {
                Sale = s,
                CustomerName = c.Name, CustomerPhone = c.Phone, CustomerAddress = c.Address,
                CityId = city.Id, CityName = city.Name,
                ProvinceId = prov.Id, ProvinceName = prov.Name,
                PaymentType = pm.Type, PaymentName = pm.Name,
                CashierName = u.FullName,
            }).FirstOrDefaultAsync();
        if (header == null) return NotFound(new { message = "Transaksi tidak ditemukan." });

        var items = await (
            from i in db.SaleItems
            join p in db.Products on i.ProductId equals p.Id
            join sub in db.SubCategories on p.SubCategoryId equals sub.Id
            where i.SaleId == id
            orderby i.Id
            select new
            {
                i.ProductId, i.ProductName, i.Price, i.Qty, i.LineTotal,
                p.SubCategoryId, sub.CategoryId, p.Unit,
            }).ToListAsync();

        var h = header.Sale;
        return Ok(new
        {
            h.Id, h.InvoiceNo, h.SaleDate, h.CustomerId, h.PaymentMethodId,
            h.Subtotal, h.DiscountPercent, h.DiscountAmount, h.PpnRate, h.PpnAmount,
            h.Total, h.PaidAmount, h.ChangeAmount, h.Note,
            header.CustomerName, header.CustomerPhone, header.CustomerAddress,
            header.CityId, header.CityName, header.ProvinceId, header.ProvinceName,
            header.PaymentType, header.PaymentName, header.CashierName,
            Items = items,
        });
    }

    [HttpPost, RequireAccess(PrivilegeAction.Create, "/pos")]
    public Task<IActionResult> Create(SaleInput input) => Run(async () =>
    {
        var id = await sales.CreateAsync(input, User.GetUserId());
        return CreatedAtAction(nameof(Get), new { id }, new { id });
    });

    [HttpPut("{id:int}"), RequireAccess(PrivilegeAction.Update)]
    public Task<IActionResult> Update(int id, SaleInput input) => Run(async () =>
        await sales.UpdateAsync(id, input, User.GetUserId()) ? NoContent() : NotFound(new { message = "Transaksi tidak ditemukan." }));

    [HttpDelete("{id:int}"), RequireAccess(PrivilegeAction.Delete)]
    public Task<IActionResult> Delete(int id) => DeleteMany([id]);

    [HttpPost("bulk-delete"), RequireAccess(PrivilegeAction.Delete)]
    public Task<IActionResult> Bulk(BulkDelete req) => DeleteMany(req.Ids);

    private Task<IActionResult> DeleteMany(List<int> ids) => Run(async () =>
    {
        var deleted = await sales.DeleteAsync(ids, User.GetUserId());
        return deleted == 0 ? NotFound(new { message = "Transaksi tidak ditemukan." }) : Ok(new { deleted });
    });

    private async Task<IActionResult> Run(Func<Task<IActionResult>> action)
    {
        try
        {
            return await action();
        }
        catch (SaleException e)
        {
            return BadRequest(new { message = e.Message });
        }
    }
}
