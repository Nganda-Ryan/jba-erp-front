import "server-only";

import { cookies, headers } from "next/headers";

import { verifyAccessJwtEmail } from "@/lib/auth/verify-access-jwt";

function requireAccessEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

async function readAccessAssertion(): Promise<string | null> {
  const headerStore = await headers();
  const fromHeader = headerStore.get("cf-access-jwt-assertion")?.trim();
  if (fromHeader) return fromHeader;
  const cookieStore = await cookies();
  return cookieStore.get("CF_Authorization")?.value?.trim() || null;
}

/**
 * Verifies the portal Access JWT and returns the authenticated email.
 * Does not trust `cf-access-authenticated-user-email` without a valid token.
 */
export async function getVerifiedAccessEmail(): Promise<string> {
  const token = await readAccessAssertion();
  if (!token) {
    throw new Error("Cloudflare Access token missing.");
  }
  return verifyAccessJwtEmail(token);
}

/** Service-token headers the BFF sends to core-api in Access mode. */
export function getAccessServiceTokenHeaders(): Record<string, string> {
  return {
    "CF-Access-Client-Id": requireAccessEnv("CF_ACCESS_CLIENT_ID"),
    "CF-Access-Client-Secret": requireAccessEnv("CF_ACCESS_CLIENT_SECRET"),
  };
}
