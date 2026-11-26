import type { ReactNode } from "react";

export const instant = false;

import { SidebarProvider } from "@/context/SidebarContext";
import AppShell from "@/layout/AppShell";
import { verifySession } from "@/lib/session";
import { SessionUserHydrator } from "@/store/sessionUserStore";

export default async function AppGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await verifySession();

  return (
    <SessionUserHydrator user={session.user}>
      <SidebarProvider>
        <AppShell>{children}</AppShell>
      </SidebarProvider>
    </SessionUserHydrator>
  );
}
