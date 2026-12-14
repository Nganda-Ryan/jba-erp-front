import "server-only";

import { redirect } from "next/navigation";

import {
  hasAnyEffectivePermission,
  hasEffectivePermission,
  type EffectivePermissionLike,
} from "@/lib/permissions/effective-permission";
import { getCachedAppUser } from "@/lib/rbac/session-user";
import { getMyEffectivePermissions } from "@/services/permissions/my-permissions.service";

/** Redirects to `/forbidden` when the session lacks the catalogue permission. */
export async function requireCatalogPermission(
  code: string,
): Promise<EffectivePermissionLike[]> {
  const user = await getCachedAppUser();
  if (!user) redirect("/forbidden");

  try {
    const { permissions } = await getMyEffectivePermissions();
    if (!hasEffectivePermission(permissions, code)) redirect("/forbidden");
    return permissions;
  } catch {
    redirect("/forbidden");
  }
}

/** Redirects when the session lacks any of the catalogue permissions (OR). */
export async function requireCatalogPermissionAny(
  codes: readonly string[],
): Promise<EffectivePermissionLike[]> {
  const user = await getCachedAppUser();
  if (!user) redirect("/forbidden");

  try {
    const { permissions } = await getMyEffectivePermissions();
    if (!hasAnyEffectivePermission(permissions, codes)) redirect("/forbidden");
    return permissions;
  } catch {
    redirect("/forbidden");
  }
}