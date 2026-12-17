"use client";

import type { ReactNode } from "react";
import { useMemo } from "react";

import { useMyPermissions } from "@/hooks/useMyPermissions";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import {
  hasAnyEffectivePermission,
  hasEffectivePermission,
  type EffectivePermissionLike,
} from "@/lib/permissions/effective-permission";

export function CanCatalog({
  permission,
  permissionsAny,
  snapshot,
  children,
  fallback = null,
}: {
  permission?: string;
  permissionsAny?: readonly string[];
  /** Server-known permissions so SSR and the first client paint can match. */
  snapshot?: readonly EffectivePermissionLike[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const hydrated = useIsHydrated();
  const query = useMyPermissions();
  const permissionsFetched = query.isFetched;

  const permissions = useMemo((): EffectivePermissionLike[] => {
    if (snapshot !== undefined) {
      if (hydrated && permissionsFetched && query.data && !query.data.error && query.data.data) {
        return query.data.data.permissions;
      }
      return [...snapshot];
    }
    if (!hydrated || !permissionsFetched) return [];
    if (query.data && !query.data.error && query.data.data) {
      return query.data.data.permissions;
    }
    return [];
  }, [hydrated, permissionsFetched, query.data, snapshot]);

  // Without a server snapshot, SSR and the first client paint must agree (permissions load after hydration).
  const permissionsSettled = snapshot !== undefined ? true : hydrated && permissionsFetched;
  if (!permissionsSettled) {
    return fallback;
  }

  const allowed = permission
    ? hasEffectivePermission(permissions, permission)
    : permissionsAny
      ? hasAnyEffectivePermission(permissions, permissionsAny)
      : true;

  return allowed ? children : fallback;
}