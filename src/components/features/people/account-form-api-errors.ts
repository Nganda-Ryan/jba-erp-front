import type { UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

type AccountFormValues = {
  firstName: string;
  lastName: string;
  timezone: string;
};

export function applyAccountFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<AccountFormValues>,
  toastId?: string | number,
): boolean {
  if (!res.error || !res.code) return false;

  if (res.code === ErrorCode.INVALID_TIMEZONE) {
    setError("timezone", { message: t("errors.VAL_1303") });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (res.code === ErrorCode.VALIDATION_ERROR) {
    setError("firstName", { message: t("errors.VAL_1301") });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  return applyApiMutationError({
    res,
    setError,
    toastId,
    fallbackMessage: t("people.profile.errors.accountSave"),
  });
}