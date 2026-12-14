"use client";

import { useMe } from "@/hooks/useMe";
import { useHasPermission } from "@/hooks/useMyPermissions";
import { canManageProject } from "@/lib/projects/project-manage";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";

export function useCanManageProject(
  pmUserId: string | undefined,
  permissionsSnapshot: EffectivePermissionLike[],
): boolean {
  const globalWrite = useHasPermission("projects:write", permissionsSnapshot);
  const meQuery = useMe();
  const userId = meQuery.data?.error ? undefined : meQuery.data?.data?.userId;

  if (globalWrite) return true;
  if (!pmUserId) return false;
  return canManageProject(permissionsSnapshot, userId, pmUserId);
}