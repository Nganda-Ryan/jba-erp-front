import type { UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

type CreateAccountFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  timezone: string;
};

function detailsHasKey(details: unknown, key: string): boolean {
  return (
    details !== null &&
    typeof details === "object" &&
    key in (details as Record<string, unknown>)
  );
}

export function applyCreateAccountFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<CreateAccountFormValues>,
  toastId?: string | number,
): boolean {
  if (!res.error || !res.code) return false;

  if (res.code === ErrorCode.USER_ALREADY_EXISTS) {
    setError("email", { message: t("errors.USER_1102") });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (res.code === ErrorCode.INVALID_TIMEZONE) {
    setError("timezone", { message: t("errors.VAL_1303") });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (res.code === ErrorCode.VALIDATION_ERROR) {
    if (detailsHasKey(res.details, "email")) {
      setError("email", { message: t("errors.VAL_1301") });
      if (toastId !== undefined) toast.dismiss(toastId);
      return true;
    }
    if (detailsHasKey(res.details, "firstName")) {
      setError("firstName", { message: t("errors.VAL_1301") });
      if (toastId !== undefined) toast.dismiss(toastId);
      return true;
    }
    if (detailsHasKey(res.details, "lastName")) {
      setError("lastName", { message: t("errors.VAL_1301") });
      if (toastId !== undefined) toast.dismiss(toastId);
      return true;
    }
    if (detailsHasKey(res.details, "timezone")) {
      setError("timezone", { message: t("errors.VAL_1301") });
      if (toastId !== undefined) toast.dismiss(toastId);
      return true;
    }
  }

  return applyApiMutationError({
    res,
    setError,
    toastId,
    fallbackMessage: t("errors.users.create"),
  });
}