import type { UseFormSetError } from "react-hook-form";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { toast } from "sonner";

import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

type RoleFormValues = {
  code: string;
  name: string;
  description: string;
  permissions: string[];
};

export function applyRoleFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<RoleFormValues>,
  options?: {
    toastId?: string | number;
    router?: Pick<AppRouterInstance, "push" | "refresh">;
    onImmutable?: () => void;
  },
): boolean {
  if (!res.error || !res.code) return false;

  if (res.code === ErrorCode.RESOURCE_ALREADY_EXISTS) {
    setError("code", { message: t("errors.RES_2002") });
    if (options?.toastId !== undefined) toast.dismiss(options.toastId);
    return true;
  }

  if (res.code === ErrorCode.INVALID_ROLE_PERMISSIONS) {
    setError("permissions", {
      message: t("admin.roles.errors.invalidPermissions"),
    });
    if (options?.toastId !== undefined) toast.dismiss(options.toastId);
    return true;
  }

  if (res.code === ErrorCode.SYSTEM_ROLE_IMMUTABLE) {
    toast.error(getApiErrorMessage(res, t("errors.generic")), {
      id: options?.toastId,
    });
    options?.onImmutable?.();
    return true;
  }

  if (res.code === ErrorCode.RESOURCE_IN_USE) {
    const details = res.details as { assignmentCount?: number } | undefined;
    const count = details?.assignmentCount;
    toast.error(
      count != null
        ? t("errors.roles.deleteInUse", undefined, { count: String(count) })
        : t("errors.roles.deleteInUseGeneric"),
      { id: options?.toastId },
    );
    return true;
  }

  return applyApiMutationError({
    res,
    setError,
    toastId: options?.toastId,
    router: options?.router,
    fallbackMessage: t("admin.roles.errors.save"),
  });
}