import "server-only";

import { cacheLife } from "next/cache";
import { cookies } from "next/headers";

import {
  decodeSessionClaims,
  SESSION_COOKIE_NAME,
} from "@/lib/session/verify-session-token";
import type { SessionPayload } from "@/types/authTypes";

export async function readPrivateSession(): Promise<SessionPayload | null> {
  "use cache: private";
  cacheLife({ stale: 300, revalidate: 3600 });

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return decodeSessionClaims(token);
}
