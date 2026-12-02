"use client";

import type { ReactNode } from "react";

import { CommandPaletteProvider } from "@/context/CommandPaletteContext";
import { useSidebar } from "@/context/SidebarContext";
import { cn } from "@/lib/utils";

import AppHeader from "@/layout/AppHeader";
import AppSidebar from "@/layout/AppSidebar";
import Backdrop from "@/layout/Backdrop";
import CommandPalette from "@/layout/CommandPalette";
import MobileTabBar from "@/layout/MobileTabBar";
import IntegrationBanner from "@/layout/IntegrationBanner";
import OfflineBanner from "@/layout/OfflineBanner";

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
        <AppSidebar />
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
            className="w-full min-w-0 flex-1 px-4 pt-4 pb-24 md:px-6 md:pt-6 lg:pb-6"
          >
            {children}
          </main>
        </div>
        <MobileTabBar />
        <CommandPalette />
      </div>
    </CommandPaletteProvider>
  );
}
