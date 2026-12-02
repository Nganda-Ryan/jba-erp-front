import type { UseFormSetError } from "react-hook-form";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { toast } from "sonner";

import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { resolveDetailsField } from "@/lib/api/api-error-behavior";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

type CalendarFormValues = {
  code: string;
  name: string;
  timezone: string;
  workingDays: string[];
};

export function applyCalendarFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<CalendarFormValues>,
  options?: {
    toastId?: string | number;
    router?: Pick<AppRouterInstance, "push" | "refresh">;
  },
): boolean {
  if (!res.error || !res.code) return false;

  if (res.code === ErrorCode.RESOURCE_ALREADY_EXISTS) {
    setError("code", { message: t("errors.RES_2002") });
    if (options?.toastId !== undefined) toast.dismiss(options.toastId);
    return true;
  }

  if (res.code === ErrorCode.INVALID_TIMEZONE) {
    setError("timezone", { message: t("errors.VAL_1303") });
    if (options?.toastId !== undefined) toast.dismiss(options.toastId);
    return true;
  }

  if (res.code === ErrorCode.VALIDATION_ERROR) {
    const field = resolveDetailsField(res.details);
    if (field === "workingDays" || field === "working_days") {
      setError("workingDays", {
        message: t("schedules.calendar.form.workingDaysRequired"),
      });
      if (options?.toastId !== undefined) toast.dismiss(options.toastId);
      return true;
    }
    if (field === "timezone") {
      setError("timezone", { message: t("errors.VAL_1303") });
      if (options?.toastId !== undefined) toast.dismiss(options.toastId);
      return true;
    }
    if (field === "code") {
      setError("code", {
        message: res.detail?.trim() || t("errors.VAL_1301"),
      });
      if (options?.toastId !== undefined) toast.dismiss(options.toastId);
      return true;
    }
  }

  return applyApiMutationError({
    res,
    setError,
    toastId: options?.toastId,
    router: options?.router,
    fallbackMessage: t(
      "schedules.calendar.form.saveError",
      "Enregistrement impossible.",
    ),
  });
}
