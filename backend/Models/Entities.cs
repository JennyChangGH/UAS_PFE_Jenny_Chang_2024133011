using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public interface IEntity { int Id { get; set; } }

[Table("table_user")]
public class AppUser : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("username")] public string Username { get; set; } = "";
    [Column("password_hash")] public string PasswordHash { get; set; } = "";
    [Column("full_name")] public string FullName { get; set; } = "";
    [Column("is_active")] public bool IsActive { get; set; } = true;
    [Column("role_id")] public int RoleId { get; set; }
}

[Table("table_role")]
public class Role : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("name"), Required, MaxLength(100)] public string Name { get; set; } = "";
    [Column("description"), MaxLength(250)] public string? Description { get; set; }
}

[Table("table_menu")]
public class Menu : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("menu_name")] public string MenuName { get; set; } = "";
    [Column("url_menu")] public string UrlMenu { get; set; } = "#";
    [Column("parent_id")] public int ParentId { get; set; }
    [Column("sort_order")] public int SortOrder { get; set; }
    [Column("is_active")] public bool IsActive { get; set; } = true;
}

[Table("table_role_privilege")]
public class RolePrivilege : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("id_role")] public int IdRole { get; set; }
    [Column("id_menu")] public int IdMenu { get; set; }
    [Column("can_read")] public bool CanRead { get; set; }
    [Column("can_create")] public bool CanCreate { get; set; }
    [Column("can_update")] public bool CanUpdate { get; set; }
    [Column("can_delete")] public bool CanDelete { get; set; }
}

[Table("table_category")]
public class Category : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("name"), Required, MaxLength(100)] public string Name { get; set; } = "";
}

[Table("table_sub_category")]
public class SubCategory : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("category_id"), Range(1, int.MaxValue, ErrorMessage = "Kategori wajib dipilih.")] public int CategoryId { get; set; }
    [Column("name"), Required, MaxLength(100)] public string Name { get; set; } = "";
}

[Table("table_product")]
public class Product : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("code"), Required, MaxLength(20)] public string Code { get; set; } = "";
    [Column("name"), Required, MaxLength(150)] public string Name { get; set; } = "";
    [Column("sub_category_id"), Range(1, int.MaxValue, ErrorMessage = "Sub kategori wajib dipilih.")] public int SubCategoryId { get; set; }
    [Column("unit"), Required, MaxLength(20)] public string Unit { get; set; } = "pcs";
    [Column("price"), Range(0, 1_000_000_000, ErrorMessage = "Harga tidak boleh negatif.")] public decimal Price { get; set; }
    [Column("stock"), Range(0, 1_000_000, ErrorMessage = "Stok tidak boleh negatif.")] public int Stock { get; set; }
}

[Table("table_province")]
public class Province : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("name"), Required, MaxLength(100)] public string Name { get; set; } = "";
}

[Table("table_city")]
public class City : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("province_id"), Range(1, int.MaxValue, ErrorMessage = "Provinsi wajib dipilih.")] public int ProvinceId { get; set; }
    [Column("name"), Required, MaxLength(100)] public string Name { get; set; } = "";
}

[Table("table_customer")]
public class Customer : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("name"), Required, MaxLength(150)] public string Name { get; set; } = "";
    [Column("phone"), MaxLength(30)] public string? Phone { get; set; }
    [Column("address"), MaxLength(250)] public string? Address { get; set; }
    [Column("city_id"), Range(1, int.MaxValue, ErrorMessage = "Kota wajib dipilih.")] public int CityId { get; set; }
}

[Table("table_payment_method")]
public class PaymentMethod : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("type"), Required, MaxLength(30)] public string Type { get; set; } = "";
    [Column("name"), Required, MaxLength(100)] public string Name { get; set; } = "";
}

[Table("table_sale")]
public class Sale : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("invoice_no")] public string InvoiceNo { get; set; } = "";
    [Column("sale_date")] public DateTime SaleDate { get; set; }
    [Column("customer_id")] public int CustomerId { get; set; }
    [Column("payment_method_id")] public int PaymentMethodId { get; set; }
    [Column("user_id")] public int UserId { get; set; }
    [Column("subtotal")] public decimal Subtotal { get; set; }
    [Column("discount_percent")] public decimal DiscountPercent { get; set; }
    [Column("discount_amount")] public decimal DiscountAmount { get; set; }
    [Column("ppn_rate")] public decimal PpnRate { get; set; }
    [Column("ppn_amount")] public decimal PpnAmount { get; set; }
    [Column("total")] public decimal Total { get; set; }
    [Column("paid_amount")] public decimal PaidAmount { get; set; }
    [Column("change_amount")] public decimal ChangeAmount { get; set; }
    [Column("note")] public string? Note { get; set; }
}

[Table("table_sale_item")]
public class SaleItem : IEntity
{
    [Column("id")] public int Id { get; set; }
    [Column("sale_id")] public int SaleId { get; set; }
    [Column("product_id")] public int ProductId { get; set; }
    [Column("product_name")] public string ProductName { get; set; } = "";
    [Column("price")] public decimal Price { get; set; }
    [Column("qty")] public int Qty { get; set; }
    [Column("line_total")] public decimal LineTotal { get; set; }
}

[Table("table_stock_history")]
public class StockHistory
{
    [Column("id")] public int Id { get; set; }
    [Column("product_id")] public int ProductId { get; set; }
    [Column("change_qty")] public int Change { get; set; }
    [Column("stock_after")] public int StockAfter { get; set; }
    [Column("type")] public string Type { get; set; } = "";
    [Column("reference")] public string? Reference { get; set; }
    [Column("note")] public string? Note { get; set; }
    [Column("user_id")] public int? UserId { get; set; }
    [Column("created_at")] public DateTime CreatedAt { get; set; }
}
