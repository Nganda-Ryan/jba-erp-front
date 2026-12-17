import { type ReactNode } from "react";

import { AppCookieSessionBoundary } from "@/components/auth/AppCookieSessionBoundary";
import { PermissionsLoader } from "@/components/auth/PermissionsLoader";
import { SidebarProvider } from "@/context/SidebarContext";
import AppShell from "@/layout/AppShell";
import { SessionUserProvider } from "@/store/sessionUserStore";

export default function AppGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <SessionUserProvider>
      <AppCookieSessionBoundary />
      <PermissionsLoader />
      <SidebarProvider>
        <AppShell>{children}</AppShell>
      </SidebarProvider>
    </SessionUserProvider>
  );
}