import type { ReactNode } from "react";

export const instant = false;

import { SidebarProvider } from "@/context/SidebarContext";
import AppShell from "@/layout/AppShell";
import { getCachedAppUser } from "@/lib/rbac/session-user";
import { verifySession } from "@/lib/session";
import { SessionUserHydrator } from "@/store/sessionUserStore";

export default async function AppGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  await verifySession();
  const sessionUser = await getCachedAppUser();

  return (
    <SessionUserHydrator user={sessionUser}>
      <SidebarProvider>
        <AppShell>{children}</AppShell>
      </SidebarProvider>
    </SessionUserHydrator>
  );
}
