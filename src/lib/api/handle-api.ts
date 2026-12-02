import "server-only";

import axios, { type AxiosError } from "axios";

import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { RoleDeniedError } from "@/lib/rbac/require-role";
import { AuthzAdminError } from "@/lib/abac/authz-admin-error";
import type { ApiResponse } from "@/types/api-response";

export function apiOk<T>(data: T): ApiResponse<T> {
  return { error: false, code: null, detail: null, data };
}

export function apiFail(
  code: string | null,
  detail: string,
  details?: unknown,
): ApiResponse<never> {
  return { error: true, code, detail, data: null, details };
}

function resolveAxiosErrorCode(error: AxiosError): string | undefined {
  if (error.code) return error.code;
  const cause = error.cause;
  if (cause !== null && typeof cause === "object" && "code" in cause) {
    const code = (cause as { code?: unknown }).code;
    if (typeof code === "string") return code;
  }
  return undefined;
}

function resolveApiErrorCode(
  body: Record<string, unknown> | undefined,
  httpStatus: number | undefined,
  axiosNetworkCode: string | undefined,
): string | null {
  const errorCode = body?.errorCode;
  if (typeof errorCode === "string" && errorCode.trim().length > 0) {
    return errorCode.trim();
  }
  if (httpStatus === 403) return ErrorCode.PERMISSION_DENIED;
  if (httpStatus != null) return String(httpStatus);
  return axiosNetworkCode ?? null;
}

export async function handleApi<T>(
  fn: () => Promise<T>,
): Promise<ApiResponse<T>> {
  try {
    return apiOk(await fn());
  } catch (e) {
    if (e instanceof RoleDeniedError) {
      return apiFail(ErrorCode.PERMISSION_DENIED, ErrorCode.PERMISSION_DENIED);
    }
    if (e instanceof AuthzAdminError) {
      if (e.status === 409) {
        return apiFail(ErrorCode.RESOURCE_LOCKED, ErrorCode.RESOURCE_LOCKED);
      }
      if (e.status === 404) {
        return apiFail(ErrorCode.RESOURCE_NOT_FOUND, ErrorCode.RESOURCE_NOT_FOUND);
      }
      return apiFail(String(e.status), e.message);
    }
    if (axios.isAxiosError(e)) {
      const body = e.response?.data as Record<string, unknown> | undefined;
      const code = resolveApiErrorCode(
        body,
        e.response?.status,
        resolveAxiosErrorCode(e),
      );
      return apiFail(code, code ?? "", body?.details);
    }
    return apiFail(ErrorCode.INTERNAL_SERVER_ERROR, ErrorCode.INTERNAL_SERVER_ERROR);
  }
}
