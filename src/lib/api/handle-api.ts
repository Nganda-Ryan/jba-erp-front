import "server-only";

import axios, { type AxiosError } from "axios";

import { RoleDeniedError } from "@/lib/rbac/require-role";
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

function pickDetailString(value: unknown): string | null {
  if (typeof value === "string" && value.trim().length > 0) return value.trim();
  if (Array.isArray(value) && value.every((v) => typeof v === "string")) {
    return (value as string[]).join(", ");
  }
  if (value !== null && typeof value === "object") {
    const d = value as Record<string, unknown>;
    return (
      pickDetailString(d.message) ??
      pickDetailString(d.error_description) ??
      pickDetailString(d.error) ??
      null
    );
  }
  return null;
}

function formatValidationFieldErrors(fields: unknown): string | null {
  if (fields === null || typeof fields !== "object" || Array.isArray(fields)) {
    return null;
  }

  const messages: string[] = [];
  for (const [field, errors] of Object.entries(
    fields as Record<string, unknown>,
  )) {
    if (typeof errors === "string" && errors.trim()) {
      messages.push(`${field}: ${errors.trim()}`);
      continue;
    }
    if (!Array.isArray(errors)) continue;
    for (const err of errors) {
      if (typeof err === "string" && err.trim()) {
        messages.push(`${field}: ${err.trim()}`);
        continue;
      }
      if (err !== null && typeof err === "object" && "message" in err) {
        const msg = (err as { message?: unknown }).message;
        if (typeof msg === "string" && msg.trim().length > 0) {
          messages.push(`${field}: ${msg.trim()}`);
        }
      }
    }
  }

  return messages.length > 0 ? messages.join(" · ") : null;
}

function resolveApiErrorDetail(
  body: Record<string, unknown> | undefined,
): string {
  const base =
    pickDetailString(body?.message) ??
    pickDetailString(body?.error_description) ??
    pickDetailString(body?.error) ??
    "La requête a échoué.";

  const details = body?.details;
  const fields =
    details !== null &&
    typeof details === "object" &&
    !Array.isArray(details) &&
    "fields" in details
      ? (details as { fields?: unknown }).fields
      : undefined;

  const fieldErrors = formatValidationFieldErrors(fields);
  if (fieldErrors) {
    return base === fieldErrors ? fieldErrors : `${base} - ${fieldErrors}`;
  }

  const nestedDetail = pickDetailString(details);
  if (nestedDetail && nestedDetail !== base) {
    return `${base} - ${nestedDetail}`;
  }

  return base;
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
  if (httpStatus != null) return String(httpStatus);
  return axiosNetworkCode ?? null;
}

function networkFailureDetail(error: AxiosError): string {
  const code = resolveAxiosErrorCode(error);
  switch (code) {
    case "ETIMEDOUT":
    case "ECONNABORTED":
      return (
        "Le serveur API ne répond pas (délai dépassé). " +
        "Vérifiez que `core-api` tourne (ex. http://127.0.0.1:8787) et réessayez."
      );
    case "ECONNREFUSED":
      return (
        "Connexion refusée par le serveur API. " +
        "Vérifiez que le backend Hono tourne et que BASE_URL pointe vers la bonne URL."
      );
    case "ENOTFOUND":
      return "Serveur API introuvable. Vérifiez BASE_URL dans `.env.local`.";
    case "ERR_NETWORK":
      return "Erreur réseau lors de l’appel à l’API.";
    default:
      if (!error.response) {
        return (
          "Impossible de joindre le serveur API. " +
          "Vérifiez BASE_URL, l’état de `core-api` et votre réseau."
        );
      }
      return error.message || "La requête a échoué.";
  }
}

export async function handleApi<T>(
  fn: () => Promise<T>,
): Promise<ApiResponse<T>> {
  try {
    return apiOk(await fn());
  } catch (e) {
    if (e instanceof RoleDeniedError) {
      return apiFail("403", e.message);
    }
    if (axios.isAxiosError(e)) {
      const body = e.response?.data as Record<string, unknown> | undefined;
      const detail = e.response
        ? resolveApiErrorDetail(body)
        : networkFailureDetail(e);
      return apiFail(
        resolveApiErrorCode(
          body,
          e.response?.status,
          resolveAxiosErrorCode(e),
        ),
        detail,
        body?.details,
      );
    }
    return apiFail(null, e instanceof Error ? e.message : "Erreur inattendue.");
  }
}
