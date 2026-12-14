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

/** Live catalogue from the shared query, or the server snapshot until it resolves. */
export function useEffectivePermissions(
  snapshot?: readonly EffectivePermissionLike[],
): readonly EffectivePermissionLike[] {
  const query = useMyPermissions();
  if (query.data && !query.data.error && query.data.data) {
    return query.data.data.permissions;
  }
  return snapshot ?? [];
}

export function useHasPermission(
  code: string,
  snapshot?: readonly EffectivePermissionLike[],
): boolean {
  return hasEffectivePermission(useEffectivePermissions(snapshot), code);
}