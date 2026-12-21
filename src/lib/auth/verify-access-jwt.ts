import { createRemoteJWKSet, jwtVerify } from "jose";

import { accessTeamIssuer } from "@/lib/auth/access-team-issuer";

const jwksByIssuer = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

function requireAccessEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function jwksForIssuer(issuer: string) {
  const cached = jwksByIssuer.get(issuer);
  if (cached) return cached;
  const jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
  jwksByIssuer.set(issuer, jwks);
  return jwks;
}

/**
 * Verifies a Cloudflare Access application JWT and returns the authenticated email.
 * Safe to call from Proxy: no `next/headers`, no `server-only`.
 */
export async function verifyAccessJwtEmail(token: string): Promise<string> {
  const issuer = accessTeamIssuer(requireAccessEnv("CF_ACCESS_TEAM_DOMAIN"));
  const audience = requireAccessEnv("CF_ACCESS_AUD");
  const { payload } = await jwtVerify(token, jwksForIssuer(issuer), {
    issuer,
    audience,
  });

  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  if (!email) {
    throw new Error("Cloudflare Access token has no email.");
  }
  return email;
}
