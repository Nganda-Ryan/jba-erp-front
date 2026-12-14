import "server-only";

import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import { getMyEffectivePermissions } from "@/services/permissions/my-permissions.service";

/** Permissions for SSR so client UI gates match the first paint. */
export async function loadMyPermissionsSnapshot(): Promise<EffectivePermissionLike[]> {
  try {
    const { permissions } = await getMyEffectivePermissions();
    return permissions;
  } catch {
    return [];
  }
}