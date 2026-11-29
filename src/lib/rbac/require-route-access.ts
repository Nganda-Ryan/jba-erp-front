import "server-only";

import { redirect } from "next/navigation";

import { hasAnyRole, type RoleMatcher } from "@/lib/rbac/access";
import { getCachedAppUser } from "@/lib/rbac/session-user";
import type { RouteAccessKey } from "@/lib/rbac/route-access";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";

export async function requireRouteAccess(
  key: RouteAccessKey | readonly RoleMatcher[],
): Promise<void> {
  const user = await getCachedAppUser();
  const allowed = typeof key === "string" ? ROUTE_ACCESS[key] : key;
  if (
    !user ||
    !hasAnyRole(user.roleAssignments ?? [], user.roles, allowed)
  ) {
    redirect("/forbidden");
  }
}