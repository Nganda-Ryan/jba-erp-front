import type { UseFormSetError, FieldValues, Path } from "react-hook-form";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { resolveApiErrorBehavior } from "@/lib/api/api-error-behavior";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { t } from "@/i18n/t";
import type { ApiResponse } from "@/types/api-response";

function detailsField(details: unknown): string | null {
  if (!details || typeof details !== "object" || !("field" in details)) return null;
  const field = (details as { field?: unknown }).field;
  return typeof field === "string" && field.trim().length > 0 ? field.trim() : null;
}

function validationReason(details: unknown): string | null {
  if (!details || typeof details !== "object" || !("reason" in details)) return null;
  const reason = (details as { reason?: unknown }).reason;
  return typeof reason === "string" ? reason : null;
}

/**
 * Maps task create/update API errors onto the task form (assignee field when relevant).
 * @returns true when the error was handled for the form.
 */
export function applyTaskFormApiErrors<TFieldValues extends FieldValues>(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<TFieldValues>,
  fallbackMessage: string,
  toastId?: string | number,
): boolean {
  if (!res.error) return false;

  if (res.code === ErrorCode.TASK_ASSIGNEE_NOT_PROJECT_MEMBER) {
    setError("assigneeId" as Path<TFieldValues>, {
      message: t("errors.VAL_1313"),
    });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (res.code === ErrorCode.USER_INACTIVE) {
    setError("assigneeId" as Path<TFieldValues>, {
      message: t("errors.USER_1103"),
    });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  if (res.code === ErrorCode.VALIDATION_ERROR) {
    const field = detailsField(res.details);
    const reason = validationReason(res.details);
    if (field === "assigneeId" && reason === "NOT_FOUND") {
      setError("assigneeId" as Path<TFieldValues>, {
        message: t("errors.projects.tasks.assigneeNotFound"),
      });
      if (toastId !== undefined) toast.dismiss(toastId);
      return true;
    }
  }

  const behavior = resolveApiErrorBehavior(res.code, res.details);
  if (behavior.channel === "field" && behavior.field === "assigneeId") {
    setError("assigneeId" as Path<TFieldValues>, {
      message: getApiErrorMessage(res, fallbackMessage),
    });
    if (toastId !== undefined) toast.dismiss(toastId);
    return true;
  }

  return false;
}