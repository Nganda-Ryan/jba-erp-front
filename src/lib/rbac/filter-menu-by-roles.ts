import type { MenuItem } from "@/config/menus/types";
import { hasAnyRole } from "@/lib/rbac/access";
import { hasEveryRole, hasSomeRole } from "@/lib/rbac/roles";
import type { RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";

function itemAllowed(
  item: MenuItem,
  roles: readonly string[],
  assignments: readonly RoleAssignmentSummaryDto[],
): boolean {
  if (item.requiredAccess?.length) {
    return hasAnyRole(assignments, roles, item.requiredAccess);
  }
  if (item.requiredRolesAny && item.requiredRolesAny.length > 0) {
    return hasSomeRole(roles, item.requiredRolesAny);
  }
  if (item.requiredRoles && item.requiredRoles.length > 0) {
    return hasEveryRole(roles, item.requiredRoles);
  }
  return true;
}

export function filterMenuByRoles(
  items: readonly MenuItem[],
  roles: readonly string[],
  assignments: readonly RoleAssignmentSummaryDto[] = [],
): MenuItem[] {
  return items
    .map((item) => {
      if (!item.children?.length) {
        return itemAllowed(item, roles, assignments) ? item : null;
      }
      const children = filterMenuByRoles(item.children, roles, assignments);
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
