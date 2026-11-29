import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { SignJWT } from "jose";
import { cacheLife } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { getAuthSecret } from "@/lib/env/server";
import { sessionClaimsFromPayload } from "@/lib/session/verify-session-token";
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

export function decrypt(session: string | undefined = ""): SessionClaims | null {
  const payload = verifySessionToken(session);
  if (!payload) return null;
  return sessionClaimsFromPayload(payload);
}

function verifySessionToken(
  token: string,
): Record<string, unknown> | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  if (!encodedHeader || !encodedPayload || !encodedSignature) return null;

  let header: { alg?: unknown };
  try {
    header = JSON.parse(
      Buffer.from(encodedHeader, "base64url").toString("utf8"),
    ) as { alg?: unknown };
  } catch {
    return null;
  }
  if (header.alg !== "HS256") return null;

  const expected = createHmac("sha256", encodedKey)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest();
  const actual = Buffer.from(encodedSignature, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as unknown;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return null;
    }
    return payload as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function readPrivateSession(): Promise<SessionPayload | null> {
  "use cache: private";
  cacheLife({ stale: 60 });

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_JWT_COOKIE)?.value;
  if (!sessionCookie) return null;

  const claims = decrypt(sessionCookie);
  if (!claims) return null;

  return {
    ...claims,
    expiresAt:
      claims.expiresAt instanceof Date
        ? claims.expiresAt
        : new Date(String(claims.expiresAt)),
  };
}

export async function getServerSessionPayload(): Promise<SessionPayload | null> {
  return readPrivateSession();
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
  return session;
});
