"use client";

import { Suspense, type ReactNode } from "react";

import { CommandPaletteProvider } from "@/context/CommandPaletteContext";
import { useSidebar } from "@/context/SidebarContext";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

import AppHeader from "@/layout/AppHeader";
import AppSidebar from "@/layout/AppSidebar";
import Backdrop from "@/layout/Backdrop";
import CommandPalette from "@/layout/CommandPalette";
import MobileTabBar from "@/layout/MobileTabBar";
import IntegrationBanner from "@/layout/IntegrationBanner";
import OfflineBanner from "@/layout/OfflineBanner";

function AppSidebarFallback() {
  return (
    <aside
      className={cn(
        "fixed top-0 left-0 z-50 flex w-[240px] flex-col bg-jba-charcoal",
        "-translate-x-full lg:translate-x-0",
        "bottom-16 lg:bottom-0",
      )}
      role="status"
      aria-label={t("layout.loading")}
    >
      <div className="flex min-h-14 items-center gap-2 border-b border-white/10 px-3 py-3">
        <Skeleton className="size-8 shrink-0 rounded-md bg-white/10" />
        <div className="min-w-0 space-y-1.5">
          <Skeleton className="h-3.5 w-16 bg-white/10" />
          <Skeleton className="h-3 w-12 bg-white/10" />
        </div>
      </div>
      <div className="space-y-2 px-2 pt-8">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-full bg-white/10" />
        ))}
      </div>
    </aside>
  );
}

function MobileTabBarFallback() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-border bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
      role="status"
      aria-label={t("layout.loading")}
    >
      <div className="grid h-16 grid-cols-4 items-center gap-2 px-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="mx-auto h-10 w-14" />
        ))}
      </div>
    </nav>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const { isExpanded } = useSidebar();
  const mainContentMargin = isExpanded ? "lg:ml-[240px]" : "lg:ml-16";

  return (
    <CommandPaletteProvider>
      <div className="min-h-screen bg-jba-canvas dark:bg-background">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-[70] focus:m-3 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:ring-2 focus:ring-ring"
        >
          Aller au contenu
        </a>
        <Suspense fallback={<AppSidebarFallback />}>
          <AppSidebar />
        </Suspense>
        <Backdrop />
        <div
          className={cn(
            "flex min-h-screen min-w-0 flex-1 flex-col transition-[margin] duration-200 ease-out motion-reduce:transition-none",
            mainContentMargin,
          )}
        >
          <AppHeader />
          <OfflineBanner />
          <IntegrationBanner />
          <main
            id="main"
            className="flex min-h-0 w-full min-w-0 flex-1 flex-col px-4 pt-4 pb-24"
          >
            {children}
          </main>
        </div>
        <Suspense fallback={<MobileTabBarFallback />}>
          <MobileTabBar />
        </Suspense>
        <CommandPalette />
      </div>
    </CommandPaletteProvider>
  );
}
