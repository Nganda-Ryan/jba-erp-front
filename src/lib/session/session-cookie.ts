import "server-only";

import { SignJWT } from "jose";
import { cookies } from "next/headers";

import { getAuthSecret } from "@/lib/env/server";
import { SESSION_COOKIE_NAME } from "@/lib/session/verify-session-token";
import type { SessionClaims, SessionPayload } from "@/types/authTypes";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function defaultSessionExpiry(): Date {
  return new Date(Date.now() + SESSION_TTL_MS);
}

function encodedKey() {
  return new TextEncoder().encode(getAuthSecret());
}

function cookieBaseOpts(expires: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires,
    sameSite: "lax" as const,
    path: "/",
  };
}

export async function encryptClaims(claims: SessionClaims) {
  const expiresAtIso =
    claims.expiresAt instanceof Date
      ? claims.expiresAt.toISOString()
      : new Date(claims.expiresAt).toISOString();
  return new SignJWT({
    email: claims.email,
    roles: claims.roles,
    roleAssignments: claims.roleAssignments,
    user: claims.user,
    expiresAt: expiresAtIso,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey());
}

/** Écrit le cookie session (évite d’importer le module `use cache: private` au login). */
export async function createSession(userInfo: SessionPayload) {
  const expiresAt =
    userInfo.expiresAt instanceof Date
      ? userInfo.expiresAt
      : new Date(userInfo.expiresAt);
  const cookieStore = await cookies();
  const sessionJwt = await encryptClaims({ ...userInfo, expiresAt });
  cookieStore.set(SESSION_COOKIE_NAME, sessionJwt, cookieBaseOpts(expiresAt));
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}