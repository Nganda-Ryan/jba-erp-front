import type { UseFormSetError } from "react-hook-form";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { toast } from "sonner";

import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

type HolidayFormValues = {
  holidayDate: string;
  label: string;
  kind: "holiday" | "catchup";
};

export function applyHolidayFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<HolidayFormValues>,
  options?: {
    toastId?: string | number;
    router?: Pick<AppRouterInstance, "push" | "refresh">;
  },
): boolean {
  if (!res.error || !res.code) return false;

  if (res.code === ErrorCode.HOLIDAY_DATE_CONFLICT) {
    setError("holidayDate", { message: t("errors.RES_2006") });
    if (options?.toastId !== undefined) toast.dismiss(options.toastId);
    return true;
  }

  return applyApiMutationError({
    res,
    setError,
    toastId: options?.toastId,
    router: options?.router,
    fallbackMessage: t(
      "schedules.holiday.form.saveError",
      "Enregistrement impossible.",
    ),
  });
}
