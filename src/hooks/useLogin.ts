"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authLoginAction } from "@/actions/authentication.actions";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { safePostLoginPath } from "@/lib/utils";
import { t } from "@/i18n/t";

function loginErrorFallback(code: string | null): string {
  if (code === ErrorCode.INTERNAL_SERVER_ERROR || code === "500") {
    return t("errors.loginUnavailable");
  }
  return t("errors.login");
}

export function useLogin(callbackUrl?: string | null) {
  const router = useRouter();

  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const result = await authLoginAction(credentials);
      if (result.error) {
        throw new Error(getApiErrorMessage(result, loginErrorFallback(result.code)));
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
