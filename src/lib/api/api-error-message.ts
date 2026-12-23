import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

const KNOWN_ERROR_CODES = new Set<string>(Object.values(ErrorCode));

/** Codes too generic for end users when a screen provides a contextual fallback. */
const CONTEXTUAL_FALLBACK_SERVER_CODES = new Set<string>([
  ErrorCode.INTERNAL_SERVER_ERROR,
  "500",
]);

function isKnownErrorCode(code: string): code is ErrorCode {
  return KNOWN_ERROR_CODES.has(code);
}

function preferContextualFallback(code: string | null, fallback: string): boolean {
  if (!code || !CONTEXTUAL_FALLBACK_SERVER_CODES.has(code)) {
    return false;
  }
  return fallback !== t("errors.generic");
}

function uploadValidationMessage(details: unknown): string | null {
  if (details === null || typeof details !== "object") return null;
  const payload = details as { field?: unknown; reason?: unknown; maxBytes?: unknown };
  if (payload.field !== "file") return null;
  if (payload.reason === "MIME_CONTENT_MISMATCH" || payload.reason === "UNSUPPORTED_TYPE") {
    return t("errors.upload.unsupportedType");
  }
  if (typeof payload.maxBytes === "number") {
    return t("errors.upload.invalidFile");
  }
  return t("errors.upload.invalidFile");
}

/** Message UX à partir du `errorCode` API. N’affiche jamais le `message` anglais du worker. */
export function getApiErrorMessage(
  response?: Pick<ApiResponse<unknown>, "code" | "detail" | "details"> | null,
  fallback = t("errors.generic"),
): string {
  const code = response?.code ?? null;

  if (code === ErrorCode.VALIDATION_ERROR) {
    const uploadMessage = uploadValidationMessage(response?.details);
    if (uploadMessage) return uploadMessage;
  }

  if (code === "403") {
    return t("errors.PERM_1201");
  }

  if (code === "404") {
    return t("errors.apiNotFound", fallback);
  }

  if (code === "401") {
    return t("errors.AUTH_1004", fallback);
  }

  if (code === "CONFIG_AUTH_SECRET") {
    return t("errors.configAuthSecret", fallback);
  }

  if (code === "CONFIG_BASE_URL") {
    return t("errors.configBaseUrl", fallback);
  }

  if (preferContextualFallback(code, fallback)) {
    return fallback;
  }

  if (
    code === ErrorCode.INTERNAL_SERVER_ERROR &&
    response?.detail &&
    response.detail !== ErrorCode.INTERNAL_SERVER_ERROR &&
    !response.detail.startsWith("errors.")
  ) {
    return response.detail;
  }

  if (code && isKnownErrorCode(code)) {
    return t(`errors.${code}`, fallback);
  }

  if (code) {
    const network = t(`errors.${code}`);
    if (network !== `errors.${code}`) return network;
  }

  return fallback;
}
