import type { MenuItem } from "@/config/menus/types";
import { hasAnyRole } from "@/lib/rbac/access";
import {
  canAccessTimeTeamPage,
  hasAnyCatalogPermission,
  type EffectivePermissionLike,
} from "@/lib/requests/team-requests-access";
import { hasEveryRole, hasSomeRole } from "@/lib/rbac/roles";
import type { RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";

type MenuFilterContext = {
  roles: readonly string[];
  assignments: readonly RoleAssignmentSummaryDto[];
  permissionCodes?: readonly string[];
  permissions?: readonly EffectivePermissionLike[];
  ledUserIds?: readonly string[];
};

function itemAllowed(item: MenuItem, ctx: MenuFilterContext): boolean {
  if (item.requiredTimeTeamAccess) {
    return canAccessTimeTeamPage(
      ctx.permissions ?? [],
      ctx.ledUserIds ?? [],
    );
  }
  if (item.requiredPermissionsAny?.length) {
    const codes = ctx.permissionCodes ?? [];
    if (hasAnyCatalogPermission(codes, item.requiredPermissionsAny)) return true;
    if (item.allowWhenLead && (ctx.ledUserIds?.length ?? 0) > 0) return true;
    return false;
  }
  if (item.requiredAccess?.length) {
    return hasAnyRole(ctx.assignments, ctx.roles, item.requiredAccess);
  }
  if (item.requiredRolesAny && item.requiredRolesAny.length > 0) {
    return hasSomeRole(ctx.roles, item.requiredRolesAny);
  }
  if (item.requiredRoles && item.requiredRoles.length > 0) {
    return hasEveryRole(ctx.roles, item.requiredRoles);
  }
  return true;
}

export function filterMenuByRoles(
  items: readonly MenuItem[],
  roles: readonly string[],
  assignments: readonly RoleAssignmentSummaryDto[] = [],
  options?: Pick<
    MenuFilterContext,
    "permissionCodes" | "permissions" | "ledUserIds"
  >,
): MenuItem[] {
  const ctx: MenuFilterContext = {
    roles,
    assignments,
    permissionCodes: options?.permissionCodes,
    permissions: options?.permissions,
    ledUserIds: options?.ledUserIds,
  };
  return items
    .map((item) => {
      if (!item.children?.length) {
        return itemAllowed(item, ctx) ? item : null;
      }
      const children = filterMenuByRoles(item.children, roles, assignments, options);
      if (children.length === 0) return null;
      if (children.length === 1) {
        const only = children[0];
        return { ...item, href: only.href, children: undefined };
      }
      return {
        ...item,
        href: children[0]?.href ?? item.href,
        children,
      };
    })
    .filter((item): item is MenuItem => item !== null);
}