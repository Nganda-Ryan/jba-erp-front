"use client";

import { useMe } from "@/hooks/useMe";
import { useEffectivePermissions } from "@/hooks/useMyPermissions";
import {
  hasEffectivePermission,
  type EffectivePermissionLike,
} from "@/lib/permissions/effective-permission";
import { canManageProject } from "@/lib/projects/project-manage";

export function useCanManageProject(
  pmUserId: string | undefined,
  permissionsSnapshot?: readonly EffectivePermissionLike[],
): boolean {
  const permissions = useEffectivePermissions(permissionsSnapshot);
  const meQuery = useMe();
  const userId = meQuery.data?.error ? undefined : meQuery.data?.data?.userId;

  if (hasEffectivePermission(permissions, "projects:write")) return true;
  if (!pmUserId) return false;
  return canManageProject(permissions, userId, pmUserId);
}