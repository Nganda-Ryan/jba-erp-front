import type { UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";
import type { TimesheetTaskStatusDto } from "@/types/dto/timesheets/timesheets.dto";

export type TimesheetFormValues = {
  projectId: string;
  workDate: string;
  tasks: Array<{
    taskId: string | null;
    hours: number;
    status: TimesheetTaskStatusDto;
  }>;
};

function validationReason(details: unknown): string | null {
  if (!details || typeof details !== "object" || !("reason" in details)) {
    return null;
  }
  const reason = (details as { reason?: unknown }).reason;
  return typeof reason === "string" ? reason : null;
}

export function applyTimesheetFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<TimesheetFormValues>,
  toastId?: string | number,
): boolean {
  if (!res.error) return false;

  if (res.code === ErrorCode.RESOURCE_ALREADY_EXISTS) {
    setError("workDate", { message: t("errors.timesheets.duplicate") });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (res.code === ErrorCode.VALIDATION_ERROR) {
    const reason = validationReason(res.details);
    if (reason === "DAILY_HOURS_EXCEEDED") {
      setError("root", { message: t("errors.timesheets.dailyHours") });
      if (toastId !== undefined) toast.dismiss(toastId);
      return true;
    }
  }

  if (res.code === ErrorCode.RESOURCE_STATE_CONFLICT) {
    const message = t("errors.timesheets.state");
    if (toastId !== undefined) toast.error(message, { id: toastId });
    return true;
  }

  const fallback = t("errors.timesheets.save");
  if (toastId !== undefined) {
    toast.error(getApiErrorMessage(res, fallback), { id: toastId });
  }
  return false;
}