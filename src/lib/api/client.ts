import "server-only";

import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosResponse,
} from "axios";

import { isAccessAuthMode } from "@/lib/auth/auth-mode";
import { getAccessServiceTokenHeaders } from "@/lib/auth/cloudflare-access";
import { getApiAcceptLanguage, getBaseUrl } from "@/lib/env/server";

const common = {
  timeout: 30_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "Accept-Language": getApiAcceptLanguage(),
  },
};

export const publicClient: AxiosInstance = axios.create({
  baseURL: getBaseUrl(),
  ...common,
});

/** Headers that identify the BFF caller to core-api. */
export function apiIdentityHeaders(email: string): Record<string, string> {
  const headers: Record<string, string> = { "x-user-email": email };
  if (isAccessAuthMode()) {
    Object.assign(headers, getAccessServiceTokenHeaders());
  }
  return headers;
}

/**
 * Routes protégées. Local : `x-user-email`.
 * Production Access : service token BFF + `x-user-email` de session.
 */
export const apiPrivate: AxiosInstance = axios.create({
  baseURL: getBaseUrl(),
  ...common,
});

apiPrivate.interceptors.request.use(async (config) => {
  const { getServerUserEmail } = await import("@/lib/session");
  const email = await getServerUserEmail();
  if (email) {
    const identity = apiIdentityHeaders(email);
    for (const [name, value] of Object.entries(identity)) {
      config.headers.set(name, value);
    }
  }
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }
  return config;
});

function unwrapEnvelope(response: AxiosResponse): AxiosResponse {
  const body = response.data as unknown;
  if (
    body !== null &&
    typeof body === "object" &&
    !Array.isArray(body) &&
    "success" in body
  ) {
    const env = body as {
      success?: boolean;
      message?: unknown;
      statusCode?: unknown;
      errorCode?: unknown;
      details?: unknown;
    };
    if (env.success === false) {
      const message =
        typeof env.message === "string" && env.message.length > 0
          ? env.message
          : "Request failed";
      throw new AxiosError(
        message,
        typeof env.statusCode === "number"
          ? String(env.statusCode)
          : undefined,
        response.config,
        response.request,
        response,
      );
    }
    if ("details" in env) {
      (response as { data: unknown }).data = env.details;
    }
  }
  return response;
}

publicClient.interceptors.response.use(unwrapEnvelope);
apiPrivate.interceptors.response.use(unwrapEnvelope);
