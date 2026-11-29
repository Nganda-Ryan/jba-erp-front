import type { UseFormSetError } from "react-hook-form";

import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

type CreateAccountFormValues = {
  fullName: string;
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
): boolean {
  if (!res.error || !res.code) return false;

  if (res.code === ErrorCode.USER_ALREADY_EXISTS) {
    setError("email", { message: t("errors.USER_1102") });
    return true;
  }

  if (res.code === ErrorCode.INVALID_TIMEZONE) {
    setError("timezone", { message: t("errors.VAL_1303") });
    return true;
  }

  if (res.code === ErrorCode.VALIDATION_ERROR) {
    if (detailsHasKey(res.details, "email")) {
      setError("email", { message: t("errors.VAL_1301") });
      return true;
    }
    if (detailsHasKey(res.details, "fullName")) {
      setError("fullName", { message: t("errors.VAL_1301") });
      return true;
    }
    if (detailsHasKey(res.details, "timezone")) {
      setError("timezone", { message: t("errors.VAL_1301") });
      return true;
    }
    setError("fullName", { message: t("errors.VAL_1301") });
    return true;
  }

  return false;
}