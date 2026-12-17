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
  isProjectManager?: boolean;
  isPoleLead?: boolean;
};

function itemAllowed(item: MenuItem, ctx: MenuFilterContext): boolean {
  const holderFlags = {
    isProjectManager: ctx.isProjectManager ?? false,
    isPoleLead: ctx.isPoleLead ?? false,
  };
  if (item.requiredTimeTeamAccess) {
    if (
      !canAccessTimeTeamPage(
        ctx.permissions ?? [],
        holderFlags,
        ctx.assignments,
        ctx.roles,
      )
    ) {
      return false;
    }
  }
  if (item.requiredPermissionsAny?.length) {
    const codes = ctx.permissionCodes ?? [];
    const catalogOk = hasAnyCatalogPermission(codes, item.requiredPermissionsAny);
    const holderOk = Boolean(
      item.allowWhenLead && (holderFlags.isProjectManager || holderFlags.isPoleLead),
    );
    if (!catalogOk && !holderOk) return false;
  }
  if (item.requiredAccess?.length) {
    if (!hasAnyRole(ctx.assignments, ctx.roles, item.requiredAccess)) return false;
  }
  if (item.requiredRolesAny && item.requiredRolesAny.length > 0) {
    if (!hasSomeRole(ctx.roles, item.requiredRolesAny)) return false;
  }
  if (item.requiredRoles && item.requiredRoles.length > 0) {
    if (!hasEveryRole(ctx.roles, item.requiredRoles)) return false;
  }
  return true;
}

export function filterMenuByRoles(
  items: readonly MenuItem[],
  roles: readonly string[],
  assignments: readonly RoleAssignmentSummaryDto[] = [],
  options?: Pick<
    MenuFilterContext,
    "permissionCodes" | "permissions" | "isProjectManager" | "isPoleLead"
  >,
): MenuItem[] {
  const ctx: MenuFilterContext = {
    roles,
    assignments,
    permissionCodes: options?.permissionCodes,
    permissions: options?.permissions,
    isProjectManager: options?.isProjectManager,
    isPoleLead: options?.isPoleLead,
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