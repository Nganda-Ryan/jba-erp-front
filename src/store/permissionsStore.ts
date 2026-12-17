"use client";

import { create } from "zustand";

import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";

type PermissionsState = {
  permissions: EffectivePermissionLike[];
  loaded: boolean;
  setPermissions: (permissions: EffectivePermissionLike[]) => void;
  reset: () => void;
};

/**
 * Permissions effectives de l'utilisateur connecté, chargées une seule fois
 * à la connexion et partagées dans toute l'app (plus de fetch par page).
 */
export const usePermissionsStore = create<PermissionsState>((set) => ({
  permissions: [],
  loaded: false,
  setPermissions: (permissions) => set({ permissions, loaded: true }),
  reset: () => set({ permissions: [], loaded: false }),
}));
