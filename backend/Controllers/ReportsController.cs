using Backend.Data;
using Backend.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Authorize]
[Route("api/reports")]
public class ReportsController(AppDbContext db, AccessService access) : ControllerBase
{
    [HttpGet("dashboard")]
    public async Task<IActionResult> Dashboard()
    {
        var userId = User.GetUserId();
        if (!await access.CanAsync(userId, "/sales", PrivilegeAction.Read) &&
            !await access.CanAsync(userId, "/reports", PrivilegeAction.Read))
            return StatusCode(403);

        var today = DateTime.Today;
        var weekStart = today.AddDays(-6);
        var monthStart = new DateTime(today.Year, today.Month, 1);
        var from = weekStart < monthStart ? weekStart : monthStart;

        var recent = await db.Sales.Where(s => s.SaleDate >= from && s.SaleDate < today.AddDays(1)).ToListAsync();
        var todaySales = recent.Where(s => s.SaleDate.Date == today).ToList();
        var monthSales = recent.Where(s => s.SaleDate >= monthStart).ToList();

        var daily = Enumerable.Range(0, 7).Select(n => weekStart.AddDays(n)).Select(d => new
        {
            Date = d,
            Total = recent.Where(s => s.SaleDate.Date == d).Sum(s => s.Total),
        });

        var topProducts = await db.SaleItems
            .GroupBy(i => new { i.ProductId, i.ProductName })
            .Select(g => new { g.Key.ProductName, Qty = g.Sum(i => i.Qty), Total = g.Sum(i => i.LineTotal) })
            .OrderByDescending(x => x.Qty).Take(5).ToListAsync();

        var lowStock = await db.Products.Where(p => p.Stock <= 10).OrderBy(p => p.Stock)
            .Select(p => new { p.Name, p.Stock, p.Unit }).ToListAsync();

        return Ok(new
        {
            TodayCount = todaySales.Count,
            TodayTotal = todaySales.Sum(s => s.Total),
            MonthTotal = monthSales.Sum(s => s.Total),
            MonthPpn = monthSales.Sum(s => s.PpnAmount),
            Daily = daily,
            TopProducts = topProducts,
            LowStock = lowStock,
        });
    }

    [HttpGet("sales"), RequireAccess(PrivilegeAction.Read, "/reports")]
    public async Task<IActionResult> Sales([FromQuery(Name = "from")] DateTime start, [FromQuery(Name = "to")] DateTime finish)
    {
        var end = finish.Date.AddDays(1);
        var rows = await (
            from s in db.Sales
            join c in db.Customers on s.CustomerId equals c.Id
            where s.SaleDate >= start.Date && s.SaleDate < end
            orderby s.SaleDate, s.Id
            select new
            {
                s.Id, s.InvoiceNo, s.SaleDate, CustomerName = c.Name,
                s.Subtotal, s.DiscountAmount, Dpp = s.Subtotal - s.DiscountAmount, s.PpnAmount, s.Total,
            }).ToListAsync();

        var categories = await (
            from i in db.SaleItems
            join s in db.Sales on i.SaleId equals s.Id
            join p in db.Products on i.ProductId equals p.Id
            join sub in db.SubCategories on p.SubCategoryId equals sub.Id
            join cat in db.Categories on sub.CategoryId equals cat.Id
            where s.SaleDate >= start.Date && s.SaleDate < end
            group i by cat.Name into g
            select new { Category = g.Key, Qty = g.Sum(x => x.Qty), Total = g.Sum(x => x.LineTotal) }).ToListAsync();

        return Ok(new
        {
            Rows = rows,
            Categories = categories.OrderByDescending(c => c.Total),
            Summary = new
            {
                Count = rows.Count,
                Subtotal = rows.Sum(r => r.Subtotal),
                Discount = rows.Sum(r => r.DiscountAmount),
                Dpp = rows.Sum(r => r.Dpp),
                Ppn = rows.Sum(r => r.PpnAmount),
                Total = rows.Sum(r => r.Total),
            },
        });
    }
}
