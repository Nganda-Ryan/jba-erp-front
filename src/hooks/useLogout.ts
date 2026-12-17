"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authLogoutAction } from "@/actions/authentication.actions";
import { usePermissionsStore } from "@/store/permissionsStore";

export function useLogout() {
  const router = useRouter();

  return useMutation({
    mutationFn: async () => {
      const result = await authLogoutAction();
      if (result.error) {
        throw new Error(result.detail ?? "Déconnexion impossible.");
      }
      return result.data;
    },
    onSuccess: () => {
      usePermissionsStore.getState().reset();
      router.push("/login");
      router.refresh();
    },
  });
}
