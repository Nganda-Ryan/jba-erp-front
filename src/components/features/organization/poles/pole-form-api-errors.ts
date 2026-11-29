import type { UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

type PoleFormValues = {
  name: string;
  code: string;
  departmentId: string;
  leadUserId: string | null;
};

export function applyPoleFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<PoleFormValues>,
  toastId?: string | number,
): boolean {
  if (!res.error || !res.code) return false;

  if (res.code === ErrorCode.RESOURCE_ALREADY_EXISTS) {
    setError("code", { message: t("errors.RES_2002") });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (res.code === ErrorCode.USER_INACTIVE) {
    setError("leadUserId", { message: t("errors.USER_1103") });
    return true;
  }

  return applyApiMutationError({
    res,
    setError,
    toastId,
    fallbackMessage: t("errors.poles.save"),
  });
}