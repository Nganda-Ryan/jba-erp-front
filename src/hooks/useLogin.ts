"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authLoginAction } from "@/actions/authentication.actions";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { safePostLoginPath } from "@/lib/utils";
import { t } from "@/i18n/t";

export function useLogin(callbackUrl?: string | null) {
  const router = useRouter();

  return useMutation({
    mutationFn: async (credentials: { username: string; password: string }) => {
      const result = await authLoginAction(credentials);
      if (result.error) {
        throw new Error(getApiErrorMessage(result, t("errors.login")));
      }
      return result.data;
    },
    onSuccess: (data) => {
      const target = safePostLoginPath(
        callbackUrl ?? data?.redirectTo ?? "/routine",
      );
      router.push(target);
      router.refresh();
    },
  });
}
