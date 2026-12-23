import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

export type ApiErrorChannel =
  | "toast"
  | "inline"
  | "redirect_login"
  | "refresh_session"
  | "field"
  | "blocking";

export type ApiErrorBehavior = {
  channel: ApiErrorChannel;
  /** Nom du champ formulaire quand `channel === "field"`. */
  field?: string;
};

function detailsRecord(details: unknown): Record<string, unknown> | null {
  if (details === null || typeof details !== "object") return null;
  return details as Record<string, unknown>;
}

/** Zod route validation: `details.fields[name] = [{ type }]`. */
export function resolveZodFieldIssues(
  details: unknown,
): Record<string, Array<{ type: string }>> | null {
  const record = detailsRecord(details);
  if (!record) return null;
  const fields = record.fields;
  if (fields === null || typeof fields !== "object" || Array.isArray(fields)) {
    return null;
  }
  return fields as Record<string, Array<{ type: string }>>;
}

/** Champ cible API (`details.field`, `details.fields`, ou première clé métier connue). */
export function resolveDetailsField(details: unknown): string | null {
  const record = detailsRecord(details);
  if (!record) return null;
  const field = record.field;
  if (typeof field === "string" && field.trim().length > 0) {
    return field.trim();
  }
  const zodFields = resolveZodFieldIssues(details);
  if (zodFields) {
    const names = Object.keys(zodFields);
    if (names.length > 0) return names[0]!;
  }
  const keys = Object.keys(record).filter((key) => key !== "fields" && key !== "reason");
  return keys.length === 1 ? keys[0]! : null;
}

export function resolveApiErrorBehavior(
  code: string | null,
  details?: unknown,
): ApiErrorBehavior {
  if (!code || code === "403") {
    return { channel: "refresh_session" };
  }

  switch (code) {
    case ErrorCode.UNAUTHORIZED:
      return { channel: "redirect_login" };
    case ErrorCode.USER_INACTIVE:
      return { channel: "redirect_login" };
    case ErrorCode.RESOURCE_FORBIDDEN:
      return { channel: "refresh_session" };
    case ErrorCode.PERMISSION_DENIED:
      return { channel: "refresh_session" };
    case ErrorCode.TASK_ASSIGNEE_NOT_PROJECT_MEMBER:
      return { channel: "field", field: "assigneeId" };
    case ErrorCode.VALIDATION_ERROR: {
      const field = resolveDetailsField(details);
      return field ? { channel: "field", field } : { channel: "toast" };
    }
    case ErrorCode.DATE_ORDER_INVALID:
    case ErrorCode.RESOURCE_ALREADY_EXISTS:
    case ErrorCode.INVALID_TIMEZONE:
    case ErrorCode.SUSPENSION_LIFT_REASON_REQUIRED:
    case ErrorCode.SIGNATURE_DOCUMENT_INVALID:
    case ErrorCode.INVALID_ROLE_PERMISSIONS:
    case ErrorCode.INVALID_ROLE_SCOPE:
      return { channel: "toast" };
    case ErrorCode.RESOURCE_NOT_FOUND:
    case ErrorCode.RESOURCE_STATE_CONFLICT:
    case ErrorCode.PERIOD_OVERLAP:
    case ErrorCode.HOLIDAY_DATE_CONFLICT:
      return { channel: "toast" };
    default:
      return { channel: "toast" };
  }
}

export function isApiError(response: Pick<ApiResponse<unknown>, "error">): boolean {
  return response.error === true;
}