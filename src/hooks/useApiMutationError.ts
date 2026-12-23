"use client";

import type { UseFormSetError, FieldValues, Path } from "react-hook-form";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { toast } from "sonner";

import { authLogoutAction } from "@/actions/authentication.actions";
import {
  isPermissionDenied,
  refreshAppSessionAfterDenied,
} from "@/lib/api/permission-denied";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  isApiError,
  resolveApiErrorBehavior,
} from "@/lib/api/api-error-behavior";
import { t } from "@/i18n/t";
import type { ApiResponse } from "@/types/api-response";

type ApplyApiMutationErrorOptions<TFieldValues extends FieldValues> = {
  res: ApiResponse<unknown>;
  fallbackMessage: string;
  toastId?: string | number;
  setError?: UseFormSetError<TFieldValues>;
  router?: Pick<AppRouterInstance, "push" | "refresh">;
  /** Retourne true si l’erreur est entièrement gérée (ex. messages métier RES_2003). */
  onDomainError?: (res: ApiResponse<unknown>) => boolean;
  onSessionRefreshed?: () => void;
};

/**
 * Applique le comportement ERP-39 / règles projet pour une mutation API.
 * @returns true si une UI d’erreur a été affichée.
 */
export function applyApiMutationError<TFieldValues extends FieldValues>({
  res,
  fallbackMessage,
  toastId,
  setError,
  router,
  onDomainError,
  onSessionRefreshed,
}: ApplyApiMutationErrorOptions<TFieldValues>): boolean {
  if (!isApiError(res)) return false;
  if (onDomainError?.(res)) return true;

  const message = getApiErrorMessage(res, fallbackMessage);
  const behavior = resolveApiErrorBehavior(res.code, res.details);

  if (behavior.channel === "redirect_login") {
    if (toastId !== undefined) {
      toast.error(message, { id: toastId });
    }
    void authLogoutAction().finally(() => {
      if (typeof window !== "undefined") {
        window.location.assign("/login");
      } else {
        router?.push("/login");
      }
    });
    return true;
  }

  if (behavior.channel === "blocking") {
    if (toastId !== undefined) {
      toast.error(message, { id: toastId });
    }
    return true;
  }

  if (behavior.channel === "inline") {
    if (toastId !== undefined) {
      toast.error(message, { id: toastId });
    }
    return true;
  }

  if (behavior.channel === "refresh_session") {
    if (toastId !== undefined) {
      toast.error(message, { id: toastId });
    } else {
      toast.error(message);
    }
    if (isPermissionDenied(res) && router) {
      void refreshAppSessionAfterDenied(() => router.refresh(), onSessionRefreshed);
    }
    return true;
  }

  if (behavior.channel === "field" && setError && behavior.field) {
    setError(behavior.field as Path<TFieldValues>, { message });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (toastId !== undefined) {
    toast.error(message, { id: toastId });
  } else {
    toast.error(message);
  }
  return true;
}

export function useApplyApiMutationError() {
  const queryClient = useQueryClient();
  return useCallback(
    <TFieldValues extends FieldValues>(
      options: ApplyApiMutationErrorOptions<TFieldValues>,
    ) =>
      applyApiMutationError({
        ...options,
        onSessionRefreshed: () => {
          void queryClient.invalidateQueries({ queryKey: ["permissions", "me"] });
          options.onSessionRefreshed?.();
        },
      }),
    [queryClient],
  );
}

export function applyApiMutationErrorOrBlockingMessage(
  res: ApiResponse<unknown>,
): string | null {
  if (!isApiError(res)) return null;
  const behavior = resolveApiErrorBehavior(res.code, res.details);
  if (behavior.channel === "blocking") {
    return getApiErrorMessage(res, t("errors.screen.inactive"));
  }
  if (behavior.channel === "inline") {
    return getApiErrorMessage(res, t("errors.screen.forbidden"));
  }
  return null;
}