using System.ComponentModel.DataAnnotations;

namespace Backend.Models;

public record LoginRequest(string Username, string Password);
public record UserInfo(int Id, string Username, string FullName);
public record LoginResponse(string Token, UserInfo User);

public record PrivilegeFlags(bool Read, bool Create, bool Update, bool Delete);
public record MenuNode(int Id, string Name, string Url, PrivilegeFlags? Privilege, List<MenuNode> Children);
public record PrivilegeRow(int MenuId, string MenuName, string ParentName, bool Read, bool Create, bool Update, bool Delete);
public record PrivilegeSave(int MenuId, bool Read, bool Create, bool Update, bool Delete);

public record UserView(int Id, string Username, string FullName, bool IsActive, int RoleId, string RoleName);
public record UserCreate(string Username, string Password, string FullName, bool IsActive, int RoleId);
public record UserUpdate(string FullName, bool IsActive, string? Password, int RoleId);

public record BulkDelete(List<int> Ids);

public record SaleItemInput(int ProductId, [Range(1, 100_000, ErrorMessage = "Jumlah minimal 1.")] int Qty);

public record SaleInput(
    DateTime SaleDate,
    int CustomerId,
    int PaymentMethodId,
    [Range(0, 100, ErrorMessage = "Diskon harus 0 - 100%.")] decimal DiscountPercent,
    decimal PaidAmount,
    [MaxLength(250)] string? Note,
    List<SaleItemInput> Items);

public record ProfileUpdate(string? FullName);
public record PasswordChange(string? CurrentPassword, string? NewPassword);
