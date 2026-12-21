"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authLogoutAction } from "@/actions/authentication.actions";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { t } from "@/i18n/t";
import { usePermissionsStore } from "@/store/permissionsStore";

export function useLogout() {
  const router = useRouter();

  return useMutation({
    mutationFn: async () => {
      const result = await authLogoutAction();
      if (result.error) {
        throw new Error(getApiErrorMessage(result, t("errors.generic")));
      }
      return result.data;
    },
    onSuccess: (data) => {
      usePermissionsStore.getState().reset();
      const target = data?.redirectTo ?? "/login";
      if (target.startsWith("/cdn-cgi/")) {
        window.location.assign(target);
        return;
      }
      router.push(target);
      router.refresh();
    },
  });
}
