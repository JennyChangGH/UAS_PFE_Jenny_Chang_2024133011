using Backend.Data;
using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Services;

public class SaleException(string message) : Exception(message);

public class SaleService(AppDbContext db, IConfiguration config)
{
    public decimal PpnRate => config.GetValue<decimal>("PpnRatePercent");

    private static decimal Round(decimal v) => Math.Round(v, 2, MidpointRounding.AwayFromZero);

    public static (decimal Discount, decimal Ppn, decimal Total) Calculate(decimal subtotal, decimal discountPercent, decimal ppnRate)
    {
        var discount = Round(subtotal * discountPercent / 100);
        var dpp = subtotal - discount;
        var ppn = Round(dpp * ppnRate / 100);
        return (discount, ppn, dpp + ppn);
    }

    public async Task<int> CreateAsync(SaleInput input, int userId)
    {
        await using var trx = await db.Database.BeginTransactionAsync();

        var sale = new Sale
        {
            InvoiceNo = Guid.NewGuid().ToString("N"),
            UserId = userId,
            PpnRate = PpnRate,
        };
        var items = await ApplyAsync(sale, input, []);
        db.Sales.Add(sale);
        await db.SaveChangesAsync();

        sale.InvoiceNo = $"INV-{sale.SaleDate:yyyyMMdd}-{sale.Id:D4}";
        items.ForEach(i => i.SaleId = sale.Id);
        db.SaleItems.AddRange(items);
        await db.SaveChangesAsync();

        foreach (var i in items)
            await StockLog.AddAsync(db, i.ProductId, -i.Qty, StockLog.Sale, sale.InvoiceNo, null, userId);

        await trx.CommitAsync();
        return sale.Id;
    }

    public async Task<bool> UpdateAsync(int id, SaleInput input, int userId)
    {
        await using var trx = await db.Database.BeginTransactionAsync();

        var sale = await db.Sales.FindAsync(id);
        if (sale == null) return false;

        var oldItems = await RemoveItemsAsync(id);
        var oldPrices = oldItems.GroupBy(i => i.ProductId).ToDictionary(g => g.Key, g => g.First().Price);

        var items = await ApplyAsync(sale, input, oldPrices);
        items.ForEach(i => i.SaleId = id);
        db.SaleItems.AddRange(items);
        await db.SaveChangesAsync();

        var oldQty = oldItems.GroupBy(i => i.ProductId).ToDictionary(g => g.Key, g => g.Sum(i => i.Qty));
        var newQty = items.ToDictionary(i => i.ProductId, i => i.Qty);
        foreach (var pid in oldQty.Keys.Union(newQty.Keys).OrderBy(x => x))
        {
            var net = oldQty.GetValueOrDefault(pid) - newQty.GetValueOrDefault(pid);
            await StockLog.AddAsync(db, pid, net, StockLog.SaleEdit, sale.InvoiceNo, null, userId);
        }

        await trx.CommitAsync();
        return true;
    }

    public async Task<int> DeleteAsync(List<int> ids, int userId)
    {
        await using var trx = await db.Database.BeginTransactionAsync();

        var found = await db.Sales.Where(s => ids.Contains(s.Id)).Select(s => new { s.Id, s.InvoiceNo }).ToListAsync();
        foreach (var sale in found)
        {
            var removed = await RemoveItemsAsync(sale.Id);
            foreach (var g in removed.GroupBy(i => i.ProductId).OrderBy(g => g.Key))
                await StockLog.AddAsync(db, g.Key, g.Sum(i => i.Qty), StockLog.SaleDelete, sale.InvoiceNo, null, userId);
        }
        var foundIds = found.Select(s => s.Id).ToList();
        var deleted = await db.Sales.Where(s => foundIds.Contains(s.Id)).ExecuteDeleteAsync();

        await trx.CommitAsync();
        return deleted;
    }

    private async Task<List<SaleItem>> RemoveItemsAsync(int saleId)
    {
        var items = await db.SaleItems.AsNoTracking().Where(i => i.SaleId == saleId).ToListAsync();
        var removed = await db.SaleItems.Where(i => i.SaleId == saleId).ExecuteDeleteAsync();
        if (removed != items.Count) throw new SaleException("Transaksi sedang diubah pengguna lain. Coba lagi.");

        foreach (var i in items)
            await db.Products.Where(p => p.Id == i.ProductId)
                .ExecuteUpdateAsync(s => s.SetProperty(p => p.Stock, p => p.Stock + i.Qty));
        return items;
    }

    private async Task<List<SaleItem>> ApplyAsync(Sale sale, SaleInput input, Dictionary<int, decimal> oldPrices)
    {
        if (input.Items is not { Count: > 0 }) throw new SaleException("Minimal satu barang.");
        if (input.SaleDate.Year < 2000) throw new SaleException("Tanggal transaksi wajib diisi.");
        if (!await db.Customers.AnyAsync(c => c.Id == input.CustomerId))
            throw new SaleException("Pelanggan wajib dipilih.");
        var payment = await db.PaymentMethods.FindAsync(input.PaymentMethodId)
            ?? throw new SaleException("Metode pembayaran wajib dipilih.");

        var items = new List<SaleItem>();
        foreach (var g in input.Items.GroupBy(i => i.ProductId).OrderBy(g => g.Key))
        {
            var qty = g.Sum(i => i.Qty);
            var product = await db.Products.AsNoTracking().FirstOrDefaultAsync(p => p.Id == g.Key)
                ?? throw new SaleException("Produk tidak ditemukan.");

            var ok = await db.Products.Where(p => p.Id == g.Key && p.Stock >= qty)
                .ExecuteUpdateAsync(s => s.SetProperty(p => p.Stock, p => p.Stock - qty));
            if (ok == 0) throw new SaleException($"Stok \"{product.Name}\" tidak cukup.");

            var price = oldPrices.TryGetValue(product.Id, out var old) ? old : product.Price;
            items.Add(new SaleItem
            {
                ProductId = product.Id,
                ProductName = product.Name,
                Price = price,
                Qty = qty,
                LineTotal = price * qty,
            });
        }

        sale.SaleDate = input.SaleDate;
        sale.CustomerId = input.CustomerId;
        sale.PaymentMethodId = payment.Id;
        sale.Note = input.Note?.Trim();
        sale.Subtotal = items.Sum(i => i.LineTotal);
        sale.DiscountPercent = input.DiscountPercent;
        (sale.DiscountAmount, sale.PpnAmount, sale.Total) = Calculate(sale.Subtotal, input.DiscountPercent, sale.PpnRate);

        sale.PaidAmount = payment.Type == "Tunai" ? input.PaidAmount : sale.Total;
        if (sale.PaidAmount < sale.Total) throw new SaleException("Uang yang dibayar kurang dari total.");
        sale.ChangeAmount = sale.PaidAmount - sale.Total;

        return items;
    }
}
