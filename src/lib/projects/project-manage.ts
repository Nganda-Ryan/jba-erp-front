import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import { hasEffectivePermission } from "@/lib/permissions/effective-permission";

/** Matches backend `canManageProject`: global write or assigned manager. */
export function canManageProject(
  permissionsSnapshot: readonly EffectivePermissionLike[],
  actorUserId: string | undefined,
  pmUserId: string | undefined,
): boolean {
  if (hasEffectivePermission(permissionsSnapshot, "projects:write")) return true;
  if (!actorUserId || !pmUserId) return false;
  return actorUserId === pmUserId;
}