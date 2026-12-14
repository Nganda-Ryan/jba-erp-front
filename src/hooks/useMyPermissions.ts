"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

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

export function useHasPermission(
  code: string,
  snapshot?: readonly EffectivePermissionLike[],
): boolean {
  const query = useMyPermissions();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const permissions = useMemo((): EffectivePermissionLike[] => {
    if (snapshot !== undefined) {
      if (hydrated && !query.data?.error && query.data?.data) {
        return query.data.data.permissions;
      }
      return [...snapshot];
    }
    if (!query.data?.error && query.data?.data) {
      return query.data.data.permissions;
    }
    return [];
  }, [hydrated, query.data, snapshot]);

  return hasEffectivePermission(permissions, code);
}