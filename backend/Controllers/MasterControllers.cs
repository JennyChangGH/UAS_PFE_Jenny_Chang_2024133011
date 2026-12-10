using Backend.Data;
using Backend.Models;
using Backend.Security;
using Backend.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[Route("api/categories"), MenuUrl("/categories")]
public class CategoriesController(AppDbContext db) : CrudController<Category>(db)
{
    protected override IQueryable<object> Query() => Db.Categories.OrderBy(c => c.Id);
}

[Route("api/sub-categories"), MenuUrl("/sub-categories")]
public class SubCategoriesController(AppDbContext db) : CrudController<SubCategory>(db)
{
    protected override IQueryable<object> Query() =>
        from s in Db.SubCategories
        join c in Db.Categories on s.CategoryId equals c.Id
        orderby s.Id
        select new { s.Id, s.Name, s.CategoryId, CategoryName = c.Name };
}

[Route("api/products"), MenuUrl("/products")]
public class ProductsController(AppDbContext db) : CrudController<Product>(db)
{
    protected override IQueryable<object> Query() =>
        from p in Db.Products
        join s in Db.SubCategories on p.SubCategoryId equals s.Id
        join c in Db.Categories on s.CategoryId equals c.Id
        orderby p.Id
        select new
        {
            p.Id, p.Code, p.Name, p.Unit, p.Price, p.Stock,
            p.SubCategoryId, SubCategoryName = s.Name,
            s.CategoryId, CategoryName = c.Name,
        };

    public override async Task<IActionResult> Create(Product input)
    {
        var result = await base.Create(input);
        if (result is CreatedAtActionResult && input.Stock > 0)
            await StockLog.AddAsync(Db, input.Id, input.Stock, StockLog.Initial, null, "Produk baru", User.GetUserId());
        return result;
    }

    public override async Task<IActionResult> Update(int id, Product input)
    {
        var oldStock = await Db.Products.AsNoTracking().Where(p => p.Id == id).Select(p => (int?)p.Stock).FirstOrDefaultAsync();
        var result = await base.Update(id, input);
        if (result is NoContentResult && oldStock != null && oldStock != input.Stock)
            await StockLog.AddAsync(Db, id, input.Stock - oldStock.Value, StockLog.Adjustment, null, "Diubah lewat data produk", User.GetUserId());
        return result;
    }

    [HttpGet("{id:int}/stock-history"), RequireAccess(PrivilegeAction.Read)]
    public async Task<IActionResult> StockHistory(int id)
    {
        if (!await Db.Products.AnyAsync(p => p.Id == id)) return NotFound(new { message = "Produk tidak ditemukan." });
        var rows = await (
            from h in Db.StockHistories
            where h.ProductId == id
            join u in Db.Users on h.UserId equals u.Id into us
            from u in us.DefaultIfEmpty()
            orderby h.CreatedAt descending, h.Id descending
            select new { h.Id, h.CreatedAt, h.Type, h.Change, h.StockAfter, h.Reference, h.Note, UserName = u != null ? u.FullName : null }
        ).ToListAsync();
        return Ok(rows);
    }
}

[Route("api/provinces"), MenuUrl("/provinces")]
public class ProvincesController(AppDbContext db) : CrudController<Province>(db)
{
    protected override IQueryable<object> Query() => Db.Provinces.OrderBy(p => p.Id);
}

[Route("api/cities"), MenuUrl("/cities")]
public class CitiesController(AppDbContext db) : CrudController<City>(db)
{
    protected override IQueryable<object> Query() =>
        from c in Db.Cities
        join p in Db.Provinces on c.ProvinceId equals p.Id
        orderby c.Id
        select new { c.Id, c.Name, c.ProvinceId, ProvinceName = p.Name };
}

[Route("api/customers"), MenuUrl("/customers")]
public class CustomersController(AppDbContext db) : CrudController<Customer>(db)
{
    protected override IQueryable<object> Query() =>
        from x in Db.Customers
        join c in Db.Cities on x.CityId equals c.Id
        join p in Db.Provinces on c.ProvinceId equals p.Id
        orderby x.Id
        select new
        {
            x.Id, x.Name, x.Phone, x.Address,
            x.CityId, CityName = c.Name,
            c.ProvinceId, ProvinceName = p.Name,
        };
}

[Route("api/payment-methods"), MenuUrl("/payment-methods")]
public class PaymentMethodsController(AppDbContext db) : CrudController<PaymentMethod>(db)
{
    protected override IQueryable<object> Query() => Db.PaymentMethods.OrderBy(p => p.Id);
}
