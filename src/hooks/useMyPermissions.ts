"use client";

import { useQuery } from "@tanstack/react-query";

import { getMyEffectivePermissionsAction } from "@/actions/my-permissions.actions";
import {
  hasEffectivePermission,
  type EffectivePermissionLike,
} from "@/lib/permissions/effective-permission";

const STALE_MS = 60_000;

export function useMyPermissions() {
  return useQuery({
    queryKey: ["permissions", "me"],
    queryFn: () => getMyEffectivePermissionsAction(),
    staleTime: STALE_MS,
  });
}

export function useEffectivePermissions(): readonly EffectivePermissionLike[] {
  const query = useMyPermissions();
  if (query.data && !query.data.error && query.data.data) {
    return query.data.data.permissions;
  }
  return [];
}

export function useHasPermission(code: string): boolean {
  return hasEffectivePermission(useEffectivePermissions(), code);
}