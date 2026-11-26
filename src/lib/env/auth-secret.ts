/**
 * Secret session JWT partagé Node (RSC/actions) et Edge (`proxy.ts`).
 * Ne pas importer depuis un composant client.
 */
export const DEV_AUTH_SECRET_FALLBACK =
  "__dev_only_AUTH_SECRET_set_AUTH_SECRET_in_env__";

export function resolveAuthSecret(): string | null {
  const raw = process.env.AUTH_SECRET?.trim();
  if (raw) return raw;
  if (process.env.NODE_ENV !== "production") {
    return DEV_AUTH_SECRET_FALLBACK;
  }
  return null;
}

export function getAuthSecretBytes(): Uint8Array | null {
  const secret = resolveAuthSecret();
  if (!secret) return null;
  return new TextEncoder().encode(secret);
}
