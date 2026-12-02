import { resolveDetailsField } from "@/lib/api/api-error-behavior";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

export type OrgProfileFormField =
  | "poleId"
  | "leadUserId"
  | "scheduleProfileId";

export function resolveOrgProfileFormField(
  res: ApiResponse<unknown>,
): OrgProfileFormField | null {
  if (!res.error || res.code !== ErrorCode.INVALID_ORG_RELATION) return null;

  const details = res.details;
  if (details !== null && typeof details === "object") {
    const record = details as Record<string, unknown>;
    const rule = record.rule;
    if (rule === "leadUserId") return rule;
    if ("leadUserId" in record) return "leadUserId";
  }

  const field = resolveDetailsField(details);
  if (
    field === "poleId" ||
    field === "leadUserId" ||
    field === "scheduleProfileId"
  ) {
    return field;
  }
  return null;
}