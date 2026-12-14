import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { cache } from "react";

import { getAuthSecret } from "@/lib/env/server";
import {
  createSession,
  deleteSession,
  encryptClaims,
} from "@/lib/session/session-cookie";
import { sessionClaimsFromPayload } from "@/lib/session/verify-session-token";
import type { SessionClaims, SessionPayload } from "@/types/authTypes";

export { createSession, deleteSession, encryptClaims };

const encodedKey = () => new TextEncoder().encode(getAuthSecret());

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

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

  const expected = createHmac("sha256", encodedKey())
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

export async function getServerSessionPayload(): Promise<SessionPayload | null> {
  const { readPrivateSession } = await import("@/lib/session/read-private-session");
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
