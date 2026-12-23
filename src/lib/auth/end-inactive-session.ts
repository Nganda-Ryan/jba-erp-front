import "server-only";

import axios from "axios";
import { cache } from "react";

import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { deleteSession } from "@/lib/session/session-cookie";
import { authenticationService } from "@/services/auth/authentication.service";

export function isUserInactiveApiError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  const data = error.response?.data;
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }
  return (data as { errorCode?: unknown }).errorCode === ErrorCode.USER_INACTIVE;
}

/**
 * Asks core-api whether the signed-in account is still active.
 * Clears the session cookie when the API reports USER_1103.
 */
export const endSessionIfAccountInactive = cache(async (): Promise<boolean> => {
  try {
    await authenticationService.getMe();
    return false;
  } catch (error) {
    if (!isUserInactiveApiError(error)) {
      return false;
    }
    await deleteSession();
    return true;
  }
});
