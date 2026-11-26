"use client";

import { useQuery } from "@tanstack/react-query";

import { authGetMeAction } from "@/actions/authentication.actions";

export function useAuthMe() {
  return useQuery({
    queryKey: ["auth", "me"] as const,
    queryFn: async () => {
      const result = await authGetMeAction();
      if (result.error) {
        throw new Error(result.detail ?? "Profil indisponible.");
      }
      return result.data;
    },
  });
}
