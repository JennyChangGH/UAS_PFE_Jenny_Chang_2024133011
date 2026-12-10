using Backend.Data;
using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Services;

public static class StockLog
{
    public const string Initial = "Stok awal";
    public const string Sale = "Penjualan";
    public const string SaleEdit = "Ubah penjualan";
    public const string SaleDelete = "Hapus penjualan";
    public const string Adjustment = "Penyesuaian";

    public static async Task AddAsync(AppDbContext db, int productId, int change, string type, string? reference, string? note, int? userId)
    {
        if (change == 0 && type != Initial) return;
        var after = await db.Products.AsNoTracking().Where(p => p.Id == productId).Select(p => p.Stock).FirstAsync();
        db.StockHistories.Add(new StockHistory
        {
            ProductId = productId, Change = change, StockAfter = after, Type = type,
            Reference = reference, Note = note, UserId = userId, CreatedAt = DateTime.Now,
        });
        await db.SaveChangesAsync();
    }
}
