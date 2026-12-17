import { Suspense } from "react";

import { getCachedAppUserFromCookie } from "@/lib/rbac/session-user";
import { SessionUserAssign } from "@/store/sessionUserStore";

/**
 * Loads the signed session cookie outside the static shell tree so app routes
 * can prerender/stream. Hydrates the client store without remounting the shell.
 */
export function AppCookieSessionBoundary() {
  return (
    <Suspense fallback={null}>
      <AppCookieSessionLoader />
    </Suspense>
  );
}

async function AppCookieSessionLoader() {
  const user = await getCachedAppUserFromCookie();
  return <SessionUserAssign user={user} />;
}