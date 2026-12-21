import type { UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { formatPeriod } from "@/lib/time";
import type { ApiResponse } from "@/types/api-response";

type AbsenceFormValues = {
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
};

function overlapMessage(details: unknown): string | null {
  if (!details || typeof details !== "object") return null;
  const record = details as Record<string, unknown>;
  const start =
    typeof record.conflictStartDate === "string"
      ? record.conflictStartDate
      : typeof record.startDate === "string"
        ? record.startDate
        : null;
  const end =
    typeof record.conflictEndDate === "string"
      ? record.conflictEndDate
      : typeof record.endDate === "string"
        ? record.endDate
        : null;
  if (start && end) {
    return `${t("errors.RES_2007")} (${formatPeriod(start, end)})`;
  }
  return null;
}

export function applyAbsenceFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<AbsenceFormValues>,
  toastId?: string | number,
): boolean {
  if (!res.error) return false;

  if (res.code === ErrorCode.VALIDATION_ERROR) {
    const message = t("errors.VAL_1301");
    setError("startDate", { message });
    setError("endDate", { message });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (res.code === ErrorCode.DATE_ORDER_INVALID) {
    setError("endDate", { message: t("errors.VAL_1302") });
    setError("endTime", { message: t("absence.form.endTimeAfterStart") });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (res.code === ErrorCode.SIGNATURE_DOCUMENT_INVALID) {
    toast.error(t("errors.absence.fileInvalid"), { id: toastId });
    return true;
  }

  if (res.code === ErrorCode.PERIOD_OVERLAP) {
    const message = overlapMessage(res.details) ?? t("errors.RES_2007");
    setError("startDate", { message });
    setError("endDate", { message });
    toast.error(message, { id: toastId });
    return true;
  }

  if (res.code === ErrorCode.RESOURCE_STATE_CONFLICT) {
    toast.error(t("errors.RES_2004"), { id: toastId });
    return true;
  }

  toast.error(getApiErrorMessage(res, t("absence.form.creating")), {
    id: toastId,
  });
  return true;
}
