"use client";

import { useMemo } from "react";

import {
  hasEffectivePermission,
  type EffectivePermissionLike,
} from "@/lib/permissions/effective-permission";
import { usePermissionsStore } from "@/store/permissionsStore";

/** Permissions effectives (lus depuis zustand, chargés à la connexion). */
export function useEffectivePermissions(): readonly EffectivePermissionLike[] {
  return usePermissionsStore((state) => state.permissions);
}

/** True une fois que la liste des permissions a été chargée dans le store. */
export function usePermissionsLoaded(): boolean {
  return usePermissionsStore((state) => state.loaded);
}

export function useHasPermission(code: string): boolean {
  const permissions = usePermissionsStore((state) => state.permissions);
  return hasEffectivePermission(permissions, code);
}

/**
 * Surface rétro-compatible : certains composants consomment encore une forme
 * "query" (`isPending`, `isFetched`, `data.data.permissions`). Comme les
 * permissions vivent désormais dans zustand, on renvoie la même forme sans
 * aucun fetch par page.
 */
export function useMyPermissions() {
  const loaded = usePermissionsStore((state) => state.loaded);
  const permissions = usePermissionsStore((state) => state.permissions);
  return useMemo(
    () => ({
      isPending: !loaded,
      isFetched: loaded,
      isError: false,
      data: loaded
        ? { error: false, code: null, detail: null, data: { permissions } }
        : undefined,
    }),
    [loaded, permissions],
  );
}
