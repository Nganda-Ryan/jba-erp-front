import type { UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { formatPeriod } from "@/lib/time";
import type { ApiResponse } from "@/types/api-response";

type LeaveFormValues = {
  startDate: string;
  endDate: string;
  userId: string | null;
  noticeOverride: boolean;
  noticeOverrideReason: string;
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

export function applyLeaveFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<LeaveFormValues>,
  toastId?: string | number,
): boolean {
  if (!res.error) return false;

  if (res.code === ErrorCode.VALIDATION_ERROR) {
    const message = t("errors.leave.noWorkingDay");
    setError("startDate", { message });
    setError("endDate", { message });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (res.code === ErrorCode.DATE_ORDER_INVALID) {
    setError("endDate", { message: t("errors.VAL_1302") });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (res.code === ErrorCode.LEAVE_NOTICE_INSUFFICIENT) {
    setError("startDate", { message: t("errors.VAL_1311") });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (res.code === ErrorCode.PERIOD_OVERLAP) {
    const message = overlapMessage(res.details) ?? t("errors.RES_2007");
    setError("startDate", { message });
    setError("endDate", { message });
    if (toastId !== undefined) toast.dismiss(toastId);
    else toast.error(message);
    return true;
  }

  if (
    res.code === ErrorCode.PERMISSION_DENIED &&
    res.details &&
    typeof res.details === "object" &&
    "reason" in res.details &&
    (res.details as { reason?: unknown }).reason ===
      "FILE_FOR_OTHER_NOT_ALLOWED"
  ) {
    const message = t("errors.leave.fileForOtherNotAllowed");
    setError("userId", { message });
    toast.error(message, { id: toastId });
    return true;
  }

  toast.error(getApiErrorMessage(res, t("leave.form.creating")), {
    id: toastId,
  });
  return true;
}
