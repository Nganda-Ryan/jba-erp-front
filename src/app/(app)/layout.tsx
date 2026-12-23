import { type ReactNode } from "react";

import { AppCookieSessionBoundary } from "@/components/auth/AppCookieSessionBoundary";
import { PermissionsLoader } from "@/components/auth/PermissionsLoader";
import { SidebarProvider } from "@/context/SidebarContext";
import AppShell from "@/layout/AppShell";
import { getCachedAppUserFromCookie } from "@/lib/rbac/session-user";
import { SessionUserProvider } from "@/store/sessionUserStore";

/** Session comes from cookies; prerender must not block on a static shell. */
export const instant = false;

export default async function AppGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  const initialMe = await getCachedAppUserFromCookie();

  return (
    <SessionUserProvider initialMe={initialMe}>
      <AppCookieSessionBoundary />
      <PermissionsLoader />
      <SidebarProvider>
        <AppShell>{children}</AppShell>
      </SidebarProvider>
    </SessionUserProvider>
  );
}