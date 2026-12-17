import { type ReactNode } from "react";

import { AppCookieSessionBoundary } from "@/components/auth/AppCookieSessionBoundary";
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
      <SidebarProvider>
        <AppShell>{children}</AppShell>
      </SidebarProvider>
    </SessionUserProvider>
  );
}