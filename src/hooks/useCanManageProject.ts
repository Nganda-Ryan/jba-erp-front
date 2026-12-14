"use client";

import { useMe } from "@/hooks/useMe";
import { useEffectivePermissions } from "@/hooks/useMyPermissions";
import { canManageProject } from "@/lib/projects/project-manage";

export function useCanManageProject(pmUserId: string | undefined): boolean {
  const permissions = useEffectivePermissions();
  const meQuery = useMe();
  const userId = meQuery.data?.error ? undefined : meQuery.data?.data?.userId;
  return canManageProject(permissions, userId, pmUserId);
}
