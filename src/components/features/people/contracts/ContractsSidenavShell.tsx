"use client";

import { useState, type ReactNode } from "react";
import { Menu } from "lucide-react";

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { t } from "@/i18n/t";

const PANEL_MIN_HEIGHT = 420;

export function ContractsSidenavShell({
  header,
  sidebar,
  children,
  drawerOpen: controlledDrawerOpen,
  onDrawerOpenChange,
}: {
  header: ReactNode;
  sidebar: ReactNode;
  children: ReactNode;
  drawerOpen?: boolean;
  onDrawerOpenChange?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const drawerOpen = controlledDrawerOpen ?? internalOpen;
  const setDrawerOpen = onDrawerOpenChange ?? setInternalOpen;

  return (
    <div
      className="overflow-hidden rounded-xl border border-border bg-card"
      style={{ minHeight: PANEL_MIN_HEIGHT }}
    >
      <div className="flex h-full" style={{ minHeight: PANEL_MIN_HEIGHT }}>
        <aside className="hidden w-52 shrink-0 border-r border-border px-3 py-5 md:block">
          {sidebar}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3 md:px-6 md:py-4">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{header}</div>
            <Drawer direction="left" open={drawerOpen} onOpenChange={setDrawerOpen}>
              <DrawerTrigger asChild>
                <button
                  type="button"
                  aria-label={t("people.contracts.openList")}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
                >
                  <Menu className="h-4 w-4" aria-hidden />
                </button>
              </DrawerTrigger>
              <DrawerContent className="w-64 p-0">
                <DrawerHeader className="border-b border-border px-4 py-4">
                  <DrawerTitle className="text-sm font-semibold">
                    {t("people.contracts.title")}
                  </DrawerTitle>
                </DrawerHeader>
                <div className="px-3 py-4">{sidebar}</div>
              </DrawerContent>
            </Drawer>
          </div>
          <div className="flex-1 p-4 md:p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
