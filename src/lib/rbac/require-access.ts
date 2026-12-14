import "server-only";

import type { RouteAccessKey } from "@/lib/rbac/route-access";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

/** Garde serveur pour une Server Action alignée sur la matrice ERP-38. */
export async function requireAccessKey(key: RouteAccessKey): Promise<void> {
  await requireRouteAccess(key);
}