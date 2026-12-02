import type { UseFormSetError } from "react-hook-form";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { toast } from "sonner";

import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { resolveDetailsField } from "@/lib/api/api-error-behavior";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

export type ScheduleProfileFormValues = {
  name: string;
  calendarId: string;
  workStart: string;
  lunchStart: string;
  lunchEnd: string;
  workEnd: string;
  presenceDeadline: string;
  n1CheckTime: string;
  pmoTimesheetCheckTime: string;
  remoteMaxDaysWeek: number;
  remoteBlockedWeekdaysJson: string[];
  remoteBlockOnClientDemo: boolean;
  remotePingSlaMin: number;
  remotePlanDeadlineDay: string;
  leaveMinNoticeDays: number;
};

const TIME_FIELDS = [
  "workStart",
  "lunchStart",
  "lunchEnd",
  "workEnd",
  "presenceDeadline",
  "n1CheckTime",
  "pmoTimesheetCheckTime",
] as const;

export function applyScheduleProfileFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<ScheduleProfileFormValues>,
  options?: {
    toastId?: string | number;
    router?: Pick<AppRouterInstance, "push" | "refresh">;
  },
): boolean {
  if (!res.error || !res.code) return false;

  if (
    res.code === ErrorCode.HOLIDAY_DATE_CONFLICT ||
    res.code === ErrorCode.RESOURCE_ALREADY_EXISTS
  ) {
    setError("name", { message: t("schedules.profile.form.nameTaken") });
    if (options?.toastId !== undefined) toast.dismiss(options.toastId);
    return true;
  }

  if (res.code === ErrorCode.DATE_ORDER_INVALID) {
    const field = resolveDetailsField(res.details);
    const message = res.detail?.trim() || t("errors.VAL_1302");
    if (field && TIME_FIELDS.includes(field as (typeof TIME_FIELDS)[number])) {
      setError(field as (typeof TIME_FIELDS)[number], { message });
    } else {
      for (const timeField of ["workStart", "workEnd", "lunchStart", "lunchEnd"] as const) {
        setError(timeField, { message });
      }
    }
    if (options?.toastId !== undefined) toast.dismiss(options.toastId);
    return true;
  }

  if (res.code === ErrorCode.VALIDATION_ERROR) {
    const field = resolveDetailsField(res.details);
    const message = res.detail?.trim() || t("errors.VAL_1301");
    if (field) {
      setError(field as keyof ScheduleProfileFormValues, { message });
      if (options?.toastId !== undefined) toast.dismiss(options.toastId);
      return true;
    }
  }

  return applyApiMutationError({
    res,
    setError,
    toastId: options?.toastId,
    router: options?.router,
    fallbackMessage: t("schedules.profile.form.saveError"),
  });
}
