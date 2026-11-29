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
  const sessionUser = {
    ...session.user,
    roles:
      session.user.roles.length > 0 ? session.user.roles : session.roles,
    roleAssignments:
      session.user.roleAssignments?.length > 0
        ? session.user.roleAssignments
        : session.roleAssignments ?? [],
  };

  return (
    <SessionUserHydrator user={sessionUser}>
      <SidebarProvider>
        <AppShell>{children}</AppShell>
      </SidebarProvider>
    </SessionUserHydrator>
  );
}
