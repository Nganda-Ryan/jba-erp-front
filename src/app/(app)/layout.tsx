import { type ReactNode, Suspense } from "react";

import { SidebarProvider } from "@/context/SidebarContext";
import AppShell from "@/layout/AppShell";
import { getCachedAppUserFromCookie } from "@/lib/rbac/session-user";
import {
  SessionUserAssign,
  SessionUserProvider,
} from "@/store/sessionUserStore";

async function SessionCookieSeed() {
  const sessionUser = await getCachedAppUserFromCookie();
  return <SessionUserAssign user={sessionUser} />;
}

export default function AppGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <SessionUserProvider>
      <Suspense fallback={null}>
        <SessionCookieSeed />
      </Suspense>
      <SidebarProvider>
        <AppShell>{children}</AppShell>
      </SidebarProvider>
    </SessionUserProvider>
  );
}
