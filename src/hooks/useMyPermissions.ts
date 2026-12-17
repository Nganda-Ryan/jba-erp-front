"use client";

import { useQuery } from "@tanstack/react-query";

import { getMyEffectivePermissionsAction } from "@/actions/my-permissions.actions";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import {
  hasEffectivePermission,
  type EffectivePermissionLike,
} from "@/lib/permissions/effective-permission";

const STALE_MS = 60_000;
const EMPTY_EFFECTIVE_PERMISSIONS: EffectivePermissionLike[] = [];

export function useMyPermissions() {
  const hydrated = useIsHydrated();
  return useQuery({
    queryKey: ["permissions", "me"],
    queryFn: () => getMyEffectivePermissionsAction(),
    staleTime: STALE_MS,
    enabled: hydrated,
  });
}

export function useEffectivePermissions(): readonly EffectivePermissionLike[] {
  const query = useMyPermissions();
  if (query.data && !query.data.error && query.data.data) {
    return query.data.data.permissions;
  }
  return EMPTY_EFFECTIVE_PERMISSIONS;
}

export function useHasPermission(code: string): boolean {
  return hasEffectivePermission(useEffectivePermissions(), code);
}