import type { UseFormSetError } from "react-hook-form";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { toast } from "sonner";

import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { resolveDetailsField } from "@/lib/api/api-error-behavior";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import {
  resolveOrgProfileFormField,
  type OrgProfileFormField,
} from "@/lib/people/resolve-org-profile-form-field";
import type { ApiResponse } from "@/types/api-response";

type ProfileFormValues = {
  poleId: string | null;
  leadUserId: string | null;
  pmUserId: string | null;
  scheduleProfileId: string;
};

function asProfileField(field: string | null): OrgProfileFormField | null {
  if (
    field === "poleId" ||
    field === "leadUserId" ||
    field === "pmUserId" ||
    field === "scheduleProfileId"
  ) {
    return field;
  }
  return null;
}

export function applyProfileFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<ProfileFormValues>,
  options?: {
    toastId?: string | number;
    router?: Pick<AppRouterInstance, "push" | "refresh">;
  },
): boolean {
  if (!res.error || !res.code) return false;

  if (res.code === ErrorCode.INVALID_ORG_RELATION) {
    const field = resolveOrgProfileFormField(res);
    const message = t("errors.USER_1111");
    if (field) {
      setError(field, { message });
    } else {
      toast.error(message, { id: options?.toastId });
    }
    if (options?.toastId !== undefined) toast.dismiss(options.toastId);
    return true;
  }

  if (res.code === ErrorCode.VALIDATION_ERROR) {
    const field =
      resolveOrgProfileFormField(res) ??
      asProfileField(resolveDetailsField(res.details));
    if (field) {
      setError(field, { message: t("errors.VAL_1301") });
      if (options?.toastId !== undefined) toast.dismiss(options.toastId);
      return true;
    }
  }

  return applyApiMutationError({
    res,
    setError,
    toastId: options?.toastId,
    router: options?.router,
    fallbackMessage: t("people.profile.errors.save"),
  });
}