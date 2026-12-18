"use client";

import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Menu } from "lucide-react";

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

export type SidenavItem<T extends string = string> = {
  id: T;
  label: string;
  icon?: LucideIcon;
  description?: string;
};

type SidenavLayoutProps<T extends string> = {
  title: string;
  items: SidenavItem<T>[];
  activeId: T;
  onActiveChange: (id: T) => void;
  children: ReactNode;
  headerTitle?: ReactNode;
  headerActions?: ReactNode;
  sidebarHeader?: ReactNode;
  minHeight?: string;
};

function NavList<T extends string>({
  title,
  items,
  activeId,
  onSelect,
}: {
  title: string;
  items: SidenavItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
}) {
  return (
    <nav className="space-y-0.5" aria-label={title}>
      {items.map((item) => {
        const Icon = item.icon;
        const selected = activeId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={selected ? "page" : undefined}
            onClick={() => onSelect(item.id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors md:py-2",
              selected
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
          >
            {Icon ? <Icon className="size-4 shrink-0" aria-hidden /> : null}
            <span className="min-w-0 flex-1">
              <span className="block truncate">{item.label}</span>
              {item.description ? (
                <span className="block truncate text-xs font-normal text-muted-foreground">
                  {item.description}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export function SidenavLayout<T extends string>({
  title,
  items,
  activeId,
  onActiveChange,
  children,
  headerTitle,
  headerActions,
  sidebarHeader,
  minHeight = "600px",
}: SidenavLayoutProps<T>) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  function handleSelect(id: T) {
    onActiveChange(id);
    setDrawerOpen(false);
  }

  return (
    <div
      className="overflow-hidden rounded-xl border border-border bg-card"
      style={{ minHeight }}
    >
      <div className="flex h-full" style={{ minHeight }}>
        <aside className="scrollbar-sidenav hidden w-64 shrink-0 overflow-y-auto border-r border-border px-3 py-5 md:block">
          {sidebarHeader ? (
            <div className="mb-3">{sidebarHeader}</div>
          ) : null}
          <NavList
            title={title}
            items={items}
            activeId={activeId}
            onSelect={onActiveChange}
          />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-2 border-b border-border p-2 md:p-3">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              {headerTitle == null && activeItem?.icon ? (
                <activeItem.icon
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden
                />
              ) : null}
              {typeof headerTitle === "string" || headerTitle == null ? (
                <h2 className="min-w-0 truncate text-sm font-semibold text-foreground">
                  {headerTitle ?? activeItem?.label ?? title}
                </h2>
              ) : (
                <div className="min-w-0 text-sm font-semibold text-foreground">
                  {headerTitle}
                </div>
              )}
            </div>

            {headerActions ? (
              <div className="flex shrink-0 items-center gap-2">{headerActions}</div>
            ) : null}

            <Drawer
              direction="bottom"
              open={drawerOpen}
              onOpenChange={setDrawerOpen}
            >
              <DrawerTrigger asChild>
                <button
                  type="button"
                  aria-label="Ouvrir le menu"
                  className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
                >
                  <Menu className="size-4" aria-hidden />
                </button>
              </DrawerTrigger>
              <DrawerContent className="max-h-[85vh] p-0">
                <DrawerHeader className="border-b border-border px-4 py-3 text-left">
                  <DrawerTitle className="text-base font-semibold">
                    {title}
                  </DrawerTitle>
                </DrawerHeader>
                <div className="scrollbar-sidenav overflow-y-auto px-3 py-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  {sidebarHeader ? (
                    <div className="mb-3">{sidebarHeader}</div>
                  ) : null}
                  <NavList
                    title={title}
                    items={items}
                    activeId={activeId}
                    onSelect={handleSelect}
                  />
                </div>
              </DrawerContent>
            </Drawer>
          </div>

          <div className="min-w-0 flex-1 p-2 md:p-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
