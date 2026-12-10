using Backend.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.EntityFrameworkCore;
using System.Reflection;

namespace Backend.Security;

public enum PrivilegeAction { Read, Create, Update, Delete }

[AttributeUsage(AttributeTargets.Class)]
public class MenuUrlAttribute(string url) : Attribute
{
    public string Url { get; } = url;
}

public class AccessService(AppDbContext db)
{
    public async Task<bool> CanAsync(int userId, string menuUrl, PrivilegeAction action)
    {
        var p = await (
            from priv in db.RolePrivileges
            join m in db.Menus on priv.IdMenu equals m.Id
            join u in db.Users on priv.IdRole equals u.RoleId
            where u.Id == userId && m.UrlMenu == menuUrl && m.IsActive && u.IsActive
            select priv).AsNoTracking().FirstOrDefaultAsync();

        return p != null && p.CanRead && action switch
        {
            PrivilegeAction.Read => true,
            PrivilegeAction.Create => p.CanCreate,
            PrivilegeAction.Update => p.CanUpdate,
            PrivilegeAction.Delete => p.CanDelete,
            _ => false,
        };
    }
}

public class RequireAccessAttribute : TypeFilterAttribute
{
    public RequireAccessAttribute(PrivilegeAction action, string menuUrl = "") : base(typeof(AccessFilter))
    {
        Arguments = [action, menuUrl];
    }
}

public class AccessFilter(AccessService access, PrivilegeAction action, string menuUrl) : IAsyncAuthorizationFilter
{
    public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        if (context.HttpContext.User.Identity?.IsAuthenticated != true)
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        var url = menuUrl != ""
            ? menuUrl
            : ((ControllerActionDescriptor)context.ActionDescriptor).ControllerTypeInfo
                .GetCustomAttribute<MenuUrlAttribute>()!.Url;

        if (!await access.CanAsync(context.HttpContext.User.GetUserId(), url, action))
            context.Result = new StatusCodeResult(StatusCodes.Status403Forbidden);
    }
}
