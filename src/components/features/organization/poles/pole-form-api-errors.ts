import type { UseFormSetError } from "react-hook-form";

import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

type PoleFormValues = {
  name: string;
  code: string;
  departmentId: string;
  leadUserId: string | null;
};

function detailsHasKey(details: unknown, key: string): boolean {
  return (
    details !== null &&
    typeof details === "object" &&
    key in (details as Record<string, unknown>)
  );
}

export function applyPoleFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<PoleFormValues>,
): boolean {
  if (!res.error || !res.code) return false;

  if (res.code === ErrorCode.RESOURCE_ALREADY_EXISTS) {
    setError("code", { message: t("errors.RES_2002") });
    return true;
  }

  if (res.code === ErrorCode.USER_INACTIVE) {
    setError("leadUserId", { message: t("errors.USER_1103") });
    return true;
  }

  if (res.code === ErrorCode.VALIDATION_ERROR) {
    if (detailsHasKey(res.details, "departmentId")) {
      setError("departmentId", { message: t("errors.VAL_1301") });
      return true;
    }
    if (detailsHasKey(res.details, "leadUserId")) {
      setError("leadUserId", { message: t("errors.VAL_1301") });
      return true;
    }
    setError("departmentId", { message: t("errors.VAL_1301") });
    return true;
  }

  return false;
}