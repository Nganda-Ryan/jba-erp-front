"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authLoginAction } from "@/actions/authentication.actions";
import { safePostLoginPath } from "@/lib/utils";

export function useLogin(callbackUrl?: string | null) {
  const router = useRouter();

  return useMutation({
    mutationFn: async (email: string) => {
      const result = await authLoginAction(email);
      if (result.error) {
        throw new Error(result.detail ?? "Connexion impossible.");
      }
      return result.data;
    },
    onSuccess: (data) => {
      const target = safePostLoginPath(
        callbackUrl ?? data?.redirectTo ?? "/dashboard",
      );
      router.push(target);
      router.refresh();
    },
  });
}
