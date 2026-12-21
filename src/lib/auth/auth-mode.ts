/** Local password login versus production Cloudflare Access. */
export type AuthMode = "dev" | "access";

/** Reads `AUTH_MODE`. Unset or any value other than `access` keeps local login. */
export function getAuthMode(): AuthMode {
  return process.env.AUTH_MODE?.trim().toLowerCase() === "access" ? "access" : "dev";
}

export function isAccessAuthMode(): boolean {
  return getAuthMode() === "access";
}
