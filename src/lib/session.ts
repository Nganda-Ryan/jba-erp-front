import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { getAuthSecret } from "@/lib/env/server";
import type { SessionClaims, SessionPayload } from "@/types/authTypes";

const encodedKey = new TextEncoder().encode(getAuthSecret());

const SESSION_JWT_COOKIE = "session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function cookieBaseOpts(expires: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires,
    sameSite: "lax" as const,
    path: "/",
  };
}

export async function createSession(userInfo: SessionPayload) {
  const expiresAt =
    userInfo.expiresAt instanceof Date
      ? userInfo.expiresAt
      : new Date(userInfo.expiresAt);
  const cookieStore = await cookies();
  const sessionJwt = await encryptClaims({ ...userInfo, expiresAt });
  cookieStore.set(SESSION_JWT_COOKIE, sessionJwt, cookieBaseOpts(expiresAt));
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_JWT_COOKIE);
}

export async function encryptClaims(claims: SessionClaims) {
  return new SignJWT(claims as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);
}

export async function decrypt(session: string | undefined = "") {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ["HS256"],
    });
    return payload as SessionClaims;
  } catch (error: unknown) {
    const code =
      error && typeof error === "object" && "code" in error
        ? String(error.code)
        : "";
    const isExpectedFailure =
      code === "ERR_JWS_SIGNATURE_VERIFICATION_FAILED" ||
      code === "ERR_JWT_EXPIRED" ||
      code === "ERR_JWS_INVALID";
    if (!isExpectedFailure) {
      console.error("[session] Failed to verify session", error);
    }
    return null;
  }
}

export async function getServerSessionPayload(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_JWT_COOKIE)?.value;
  if (!sessionCookie) return null;

  const claims = await decrypt(sessionCookie);
  if (!claims) return null;

  return {
    ...claims,
    expiresAt:
      claims.expiresAt instanceof Date
        ? claims.expiresAt
        : new Date(String(claims.expiresAt)),
  };
}

export async function getServerUserEmail(): Promise<string | null> {
  const session = await getServerSessionPayload();
  return session?.email ?? session?.user.email ?? null;
}

export function defaultSessionExpiry(): Date {
  return new Date(Date.now() + SESSION_TTL_MS);
}

export const verifySession = cache(async () => {
  const session = await getServerSessionPayload();
  if (!session) redirect("/login");

  const expiresAt = new Date(session.expiresAt);
  if (expiresAt <= new Date()) redirect("/login");

  return session;
});
