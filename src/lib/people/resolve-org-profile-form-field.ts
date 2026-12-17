import { resolveDetailsField } from "@/lib/api/api-error-behavior";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

export type OrgProfileFormField =
  | "poleId"
  | "scheduleProfileId";

export function resolveOrgProfileFormField(
  res: ApiResponse<unknown>,
): OrgProfileFormField | null {
  if (!res.error || res.code !== ErrorCode.INVALID_ORG_RELATION) return null;

  const field = resolveDetailsField(res.details);
  if (field === "poleId" || field === "scheduleProfileId") {
    return field;
  }
  return null;
}