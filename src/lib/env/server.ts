import "server-only";

import { resolveAuthSecret } from "@/lib/env/auth-secret";

export { DEV_AUTH_SECRET_FALLBACK } from "@/lib/env/auth-secret";

function requireEnv(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return v;
}

function envOrDefault(name: string, fallback: string): string {
  const v = process.env[name]?.trim();
  return v && v.length > 0 ? v : fallback;
}

/**
 * Base URL du worker `core-api` (slash final normalisé).
 * Tolère une valeur collée depuis un `.env` (`BASE_URL=https://…`).
 */
export function getBaseUrl(): string {
  let raw = requireEnv("BASE_URL").trim();
  if (/^BASE_URL=/i.test(raw)) {
    raw = raw.replace(/^BASE_URL=/i, "").trim();
  }
  raw = raw.replace(/\/+$/, "").replace(/\/api\/v1$/i, "");
  if (!/^https?:\/\//i.test(raw)) {
    throw new Error(
      `BASE_URL must be an http(s) URL (got ${JSON.stringify(raw.slice(0, 80))})`,
    );
  }
  return `${raw}/`;
}

export function getApiAcceptLanguage(): string {
  return envOrDefault("API_ACCEPT_LANGUAGE", "fr-FR");
}

/** Secret pour le cookie session chiffré (`jose`, `src/lib/session.ts`). */
export function getAuthSecret(): string {
  const resolved = resolveAuthSecret();
  if (resolved) {
    if (
      process.env.NODE_ENV !== "production" &&
      !process.env.AUTH_SECRET?.trim()
    ) {
      console.warn(
        "[env] AUTH_SECRET manquant : utilisation d’un secret de développement. " +
          "Ajoutez AUTH_SECRET dans `.env` ou `.env.local`.",
      );
    }
    return resolved;
  }
  return requireEnv("AUTH_SECRET");
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}
