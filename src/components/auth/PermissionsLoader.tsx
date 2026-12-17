"use client";

import { useEffect } from "react";

import { getMyEffectivePermissionsAction } from "@/actions/my-permissions.actions";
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
    void getMyEffectivePermissionsAction().then((res) => {
      if (cancelled) return;
      const permissions = !res.error && res.data ? res.data.permissions : [];
      usePermissionsStore.getState().setPermissions(permissions);
    });
    return () => {
      cancelled = true;
    };
  }, [loaded]);

  return null;
}
