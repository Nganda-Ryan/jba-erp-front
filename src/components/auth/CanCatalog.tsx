"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";

import { useMyPermissions } from "@/hooks/useMyPermissions";
import {
  hasAnyEffectivePermission,
  hasEffectivePermission,
  type EffectivePermissionLike,
} from "@/lib/permissions/effective-permission";

function resolvePermissions(
  snapshot: readonly EffectivePermissionLike[] | undefined,
  hydrated: boolean,
  queryPermissions: EffectivePermissionLike[] | undefined,
): EffectivePermissionLike[] {
  if (snapshot !== undefined) {
    if (hydrated && queryPermissions) return queryPermissions;
    return [...snapshot];
  }
  return queryPermissions ?? [];
}

export function CanCatalog({
  permission,
  permissionsAny,
  snapshot,
  children,
  fallback = null,
}: {
  permission?: string;
  permissionsAny?: readonly string[];
  snapshot?: readonly EffectivePermissionLike[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const query = useMyPermissions();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const permissions = useMemo(
    () =>
      resolvePermissions(
        snapshot,
        hydrated,
        !query.data?.error && query.data?.data
          ? query.data.data.permissions
          : undefined,
      ),
    [hydrated, query.data, snapshot],
  );

  const allowed = permission
    ? hasEffectivePermission(permissions, permission)
    : permissionsAny
      ? hasAnyEffectivePermission(permissions, permissionsAny)
      : true;

  return allowed ? children : fallback;
}