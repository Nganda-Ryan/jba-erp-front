"use client";

import { useQuery } from "@tanstack/react-query";

import { getMyEffectivePermissionsAction } from "@/actions/my-permissions.actions";
import { isSamePermissionCode } from "@/lib/permissions/permission-code";

const STALE_MS = 60_000;

export function useMyPermissions() {
  return useQuery({
    queryKey: ["permissions", "me"],
    queryFn: () => getMyEffectivePermissionsAction(),
    staleTime: STALE_MS,
  });
}

export function useHasPermission(code: string): boolean {
  const query = useMyPermissions();
  const permissions = query.data?.error ? [] : query.data?.data?.permissions ?? [];
  return permissions.some((item) => isSamePermissionCode(item.code, code));
}