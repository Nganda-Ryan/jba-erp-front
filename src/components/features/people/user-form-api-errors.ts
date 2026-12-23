import type { UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import {
  resolveDetailsField,
  resolveZodFieldIssues,
} from "@/lib/api/api-error-behavior";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

type CreateAccountFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  timezone: string;
  roleCodes: string[];
  scheduleProfileId: string;
  poleId: string | null;
};

const CREATE_ACCOUNT_FORM_FIELDS = new Set<string>([
  "firstName",
  "lastName",
  "email",
  "timezone",
  "roleCodes",
  "scheduleProfileId",
  "poleId",
]);

function asCreateAccountFormField(
  apiField: string | null,
): keyof CreateAccountFormValues | null {
  if (!apiField || !CREATE_ACCOUNT_FORM_FIELDS.has(apiField)) {
    return null;
  }
  return apiField as keyof CreateAccountFormValues;
}

function validationMessageForCreateAccountField(
  field: keyof CreateAccountFormValues,
  details: unknown,
): string {
  if (field === "email") {
    const issues = resolveZodFieldIssues(details)?.email;
    const invalidFormat = issues?.some(
      (issue) => issue.type === "INVALID_FORMAT" || issue.type === "INVALID_STRING",
    );
    if (invalidFormat) {
      return t("people.form.emailInvalid");
    }
  }
  return t("errors.VAL_1301");
}

export function applyCreateAccountFormApiErrors(
  res: ApiResponse<unknown>,
  setError: UseFormSetError<CreateAccountFormValues>,
  toastId?: string | number,
): boolean {
  if (!res.error) return false;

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
    const apiField = resolveDetailsField(res.details);
    const formField = asCreateAccountFormField(apiField);
    if (formField) {
      setError(formField, {
        message: validationMessageForCreateAccountField(formField, res.details),
      });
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