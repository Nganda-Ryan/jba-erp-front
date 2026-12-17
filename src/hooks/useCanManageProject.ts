"use client";

import { useIsHydrated } from "@/hooks/useIsHydrated";
import { useMe } from "@/hooks/useMe";
import { useEffectivePermissions } from "@/hooks/useMyPermissions";
import { canManageProject } from "@/lib/projects/project-manage";

export function useCanManageProject(pmUserId: string | undefined): boolean {
  const hydrated = useIsHydrated();
  const permissions = useEffectivePermissions();
  const meQuery = useMe();
  if (!hydrated) return false;
  const userId = meQuery.data?.error ? undefined : meQuery.data?.data?.userId;
  return canManageProject(permissions, userId, pmUserId);
}
