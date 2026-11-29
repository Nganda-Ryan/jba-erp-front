import { jwtVerify } from "jose";

import { getAuthSecretBytes } from "@/lib/env/auth-secret";
import type { SessionClaims, SessionUser } from "@/types/authTypes";
import type { RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";

export const SESSION_COOKIE_NAME = "session";

function parseExpiresAt(raw: unknown): Date | null {
  if (raw instanceof Date) return raw;
  if (raw == null) return null;
  const d = new Date(String(raw));
  return Number.isNaN(d.getTime()) ? null : d;
}

function isClaimsExpired(payload: Record<string, unknown>): boolean {
  const expSec = typeof payload.exp === "number" ? payload.exp : null;
  if (expSec != null && Date.now() / 1000 >= expSec) {
    return true;
  }
  const expiresAt = parseExpiresAt(payload.expiresAt);
  if (expiresAt && expiresAt.getTime() <= Date.now()) {
    return true;
  }
  return false;
}

function normalizeRoles(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim());
}

export function sessionClaimsFromPayload(
  payload: Record<string, unknown>,
): SessionClaims | null {
  if (isClaimsExpired(payload)) return null;
  return payloadToSessionClaims(payload);
}

function payloadToSessionClaims(
  payload: Record<string, unknown>,
): SessionClaims | null {
  const email = typeof payload.email === "string" ? payload.email : "";
  const roles = normalizeRoles(payload.roles);
  const expiresAt = parseExpiresAt(payload.expiresAt);
  if (!expiresAt || !email) return null;

  const userRaw = payload.user;
  if (!userRaw || typeof userRaw !== "object") return null;

  const user = userRaw as SessionUser;
  const roleAssignments = Array.isArray(
    (payload as { roleAssignments?: unknown }).roleAssignments,
  )
    ? ((payload as { roleAssignments: RoleAssignmentSummaryDto[] })
        .roleAssignments ?? [])
    : (user.roleAssignments ?? []);

  return {
    email,
    roles,
    roleAssignments,
    expiresAt,
    user: { ...user, roleAssignments, roles: user.roles?.length ? user.roles : roles },
  };
}

/**
 * Décode le JWT du cookie session (Edge / proxy).
 * Ne pas importer `server-only` ni `next/headers` ici.
 */
export async function decodeSessionClaims(
  token: string | undefined,
): Promise<SessionClaims | null> {
  if (!token) return null;
  const key = getAuthSecretBytes();
  if (!key || key.byteLength === 0) return null;

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });

    return sessionClaimsFromPayload(payload as Record<string, unknown>);
  } catch {
    return null;
  }
}

export async function isSessionTokenValid(
  token: string | undefined,
): Promise<boolean> {
  const claims = await decodeSessionClaims(token);
  return claims !== null;
}
