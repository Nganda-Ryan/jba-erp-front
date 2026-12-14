import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ApiResponse } from "@/types/api-response";

const KNOWN_ERROR_CODES = new Set<string>(Object.values(ErrorCode));

function isKnownErrorCode(code: string): code is ErrorCode {
  return KNOWN_ERROR_CODES.has(code);
}

/** Message UX à partir du `errorCode` API. N’affiche jamais le `message` anglais du worker. */
export function getApiErrorMessage(
  response?: Pick<ApiResponse<unknown>, "code" | "detail"> | null,
  fallback = t("errors.generic"),
): string {
  const code = response?.code ?? null;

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
