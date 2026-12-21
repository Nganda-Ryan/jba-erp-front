import "server-only";

import axios, { type AxiosError } from "axios";

import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { CatalogPermissionDeniedError } from "@/lib/rbac/require-catalog-permission-action";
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
  const response: ApiResponse<never> = {
    error: true,
    code,
    detail,
    data: null,
  };
  if (details !== undefined) {
    response.details = details;
  }
  return response;
}

/** Ensures server action responses are JSON-safe (no undefined, no circular refs). */
export function toServerActionPayload<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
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
    return toServerActionPayload(apiOk(await fn()));
  } catch (e) {
    if (e instanceof RoleDeniedError || e instanceof CatalogPermissionDeniedError) {
      return toServerActionPayload(
        apiFail(ErrorCode.PERMISSION_DENIED, ErrorCode.PERMISSION_DENIED),
      );
    }
    if (e instanceof AuthzAdminError) {
      if (e.status === 409) {
        return toServerActionPayload(
          apiFail(ErrorCode.RESOURCE_LOCKED, ErrorCode.RESOURCE_LOCKED),
        );
      }
      if (e.status === 404) {
        return toServerActionPayload(
          apiFail(ErrorCode.RESOURCE_NOT_FOUND, ErrorCode.RESOURCE_NOT_FOUND),
        );
      }
      return toServerActionPayload(apiFail(String(e.status), e.message));
    }
    if (axios.isAxiosError(e)) {
      const rawBody = e.response?.data;
      const body =
        rawBody !== null && typeof rawBody === "object" && !Array.isArray(rawBody)
          ? (rawBody as Record<string, unknown>)
          : undefined;
      const code = resolveApiErrorCode(
        body,
        e.response?.status,
        resolveAxiosErrorCode(e),
      );
      const payload = apiFail(code, code ?? "", body?.details);
      return toServerActionPayload(payload);
    }
    if (e instanceof Error) {
      if (e.message.includes("AUTH_SECRET")) {
        return toServerActionPayload(apiFail("CONFIG_AUTH_SECRET", "CONFIG_AUTH_SECRET"));
      }
      if (e.message.includes("BASE_URL")) {
        return toServerActionPayload(apiFail("CONFIG_BASE_URL", "CONFIG_BASE_URL"));
      }
      if (e.message.includes("CF_ACCESS_") || e.message.includes("Cloudflare Access")) {
        return toServerActionPayload(apiFail(ErrorCode.UNAUTHORIZED, ErrorCode.UNAUTHORIZED));
      }
      const detail = e.message.trim() || ErrorCode.INTERNAL_SERVER_ERROR;
      return toServerActionPayload(
        apiFail(ErrorCode.INTERNAL_SERVER_ERROR, detail),
      );
    }
    return toServerActionPayload(
      apiFail(ErrorCode.INTERNAL_SERVER_ERROR, ErrorCode.INTERNAL_SERVER_ERROR),
    );
  }
}
