"use client";

import { useIconHover } from "@animateicons/react";
import {
  CalendarCheckIcon,
  EllipsisIcon,
  KanbanIcon,
  LayoutDashboardIcon,
} from "@animateicons/react/lucide";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useSidebar } from "@/context/SidebarContext";
import {
  isLeafActive,
  isMobileOverflowPath,
  MOBILE_TAB_HREFS,
} from "@/lib/layout/menu-groups";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/routine", label: t("nav.mobile.routine"), icon: LayoutDashboardIcon },
  { href: "/time/me", label: "Temps", icon: CalendarCheckIcon },
  { href: "/projects", label: "Projets", icon: KanbanIcon },
] as const;

function TabLink({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: (typeof TABS)[number]["icon"];
  active: boolean;
  onNavigate: () => void;
}) {
  const { ref, triggerProps } = useIconHover();

  return (
    <Link
      href={href}
      {...triggerProps}
      onClick={onNavigate}
      className={cn(
        "flex h-full min-h-11 flex-col items-center justify-center gap-1 text-xs font-medium",
        "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        active ? "text-foreground" : "text-muted-foreground",
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon ref={ref} size={20} aria-hidden />
      {label}
    </Link>
  );
}

export default function MobileTabBar() {
  const pathname = usePathname();
  const { isMobileOpen, toggleMobileSidebar, closeMobileSidebar } = useSidebar();
  const moreActive = isMobileOverflowPath(pathname) || isMobileOpen;
  const moreHover = useIconHover();

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-border bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid h-16 grid-cols-4">
        {TABS.map((tab) => (
          <li key={tab.href}>
            <TabLink
              href={tab.href}
              label={tab.label}
              icon={tab.icon}
              active={
                isLeafActive(pathname, tab.href, MOBILE_TAB_HREFS) && !isMobileOpen
              }
              onNavigate={closeMobileSidebar}
            />
          </li>
        ))}
        <li>
          <button
            type="button"
            {...moreHover.triggerProps}
            onClick={toggleMobileSidebar}
            className={cn(
              "flex h-full w-full min-h-11 flex-col items-center justify-center gap-1 text-xs font-medium",
              "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              moreActive ? "text-foreground" : "text-muted-foreground",
            )}
            aria-expanded={isMobileOpen}
            aria-controls="app-sidebar"
          >
            <EllipsisIcon ref={moreHover.ref} size={20} aria-hidden />
            Plus
          </button>
        </li>
      </ul>
    </nav>
  );
}
