"use client";

import { authRefreshSessionAction } from "@/actions/authentication.actions";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

export function isPermissionDenied(
  response: Pick<ApiResponse<unknown>, "code">,
): boolean {
  return (
    response.code === ErrorCode.PERMISSION_DENIED ||
    response.code === ErrorCode.RESOURCE_FORBIDDEN ||
    response.code === "403"
  );
}

/** Recharge la session après un refus API (rôles, permissions catalogue). */
export async function refreshAppSessionAfterDenied(
  refresh: () => void,
  onSessionRefreshed?: () => void,
) {
  const result = await authRefreshSessionAction();
  if (!result.error) {
    onSessionRefreshed?.();
    refresh();
  }
}