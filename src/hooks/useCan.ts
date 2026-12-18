"use client";

import { hasEffectivePermission } from "@/lib/permissions/effective-permission";
import { usePermissionsStore } from "@/store/permissionsStore";
import { useSessionUser } from "@/store/sessionUserStore";

/** True when the session catalogue includes `permission`. */
export function useCan(permission: string): boolean {
  const permissions = usePermissionsStore((state) => state.permissions);
  return hasEffectivePermission(permissions, permission);
}

/**
 * Page or action access: catalogue permission (RBAC) or resource owner (ABAC).
 * Wait for `loaded` before hiding UI — empty catalogue looks like "no permission".
 */
export function useCanAccess(permission: string, ownerId?: string | null) {
  const can = useCan(permission);
  const permissionsLoaded = usePermissionsStore((state) => state.loaded);
  const session = useSessionUser();
  const isOwner = Boolean(ownerId && session?.userId === ownerId);

  return {
    loaded: permissionsLoaded && session !== null,
    allowed: can || isOwner,
    isOwner,
  };
}
