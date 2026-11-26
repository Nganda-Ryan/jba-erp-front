import type { MenuItem } from "@/config/menus/types";
import { hasEveryRole, hasSomeRole } from "@/lib/rbac/roles";

function itemAllowed(item: MenuItem, roles: readonly string[]): boolean {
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
): MenuItem[] {
  return items
    .filter((item) => itemAllowed(item, roles))
    .map((item) => {
      if (!item.children?.length) return item;
      return { ...item, children: filterMenuByRoles(item.children, roles) };
    });
}
