"use client";

import { useEffect } from "react";

import { authLogoutAction } from "@/actions/authentication.actions";
import { getMyEffectivePermissionsAction } from "@/actions/my-permissions.actions";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { usePermissionsStore } from "@/store/permissionsStore";

/**
 * Charge la liste des permissions une seule fois par session (à la connexion /
 * au premier chargement de l'app) dans le store zustand, partagé partout.
 */
export function PermissionsLoader() {
  const loaded = usePermissionsStore((state) => state.loaded);

  useEffect(() => {
    if (loaded) return;
    let cancelled = false;
    void getMyEffectivePermissionsAction().then(async (res) => {
      if (cancelled) return;
      if (res.error && res.code === ErrorCode.USER_INACTIVE) {
        await authLogoutAction();
        window.location.assign("/login");
        return;
      }
      const permissions = !res.error && res.data ? res.data.permissions : [];
      usePermissionsStore.getState().setPermissions(permissions);
    });
    return () => {
      cancelled = true;
    };
  }, [loaded]);

  return null;
}
