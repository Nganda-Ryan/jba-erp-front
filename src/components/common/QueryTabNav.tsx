"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type QueryTab = {
  id: string;
  label: string;
  href: string;
  icon?: LucideIcon;
};

export function QueryTabNav({
  ariaLabel,
  tabs,
  activeId,
}: {
  ariaLabel: string;
  tabs: readonly QueryTab[];
  activeId: string;
}) {
  return (
    <nav
      className="flex gap-0 overflow-x-auto border-b border-border"
      aria-label={ariaLabel}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = tab.id === activeId;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={cn(
              "relative inline-flex min-h-11 shrink-0 items-center gap-2 px-3 text-sm whitespace-nowrap transition-colors",
              "focus-visible:ring-2 focus-visible:ring-jba-orange/50 focus-visible:outline-none",
              active
                ? "font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
            aria-current={active ? "page" : undefined}
          >
            {Icon ? <Icon size={16} aria-hidden className="shrink-0" /> : null}
            {tab.label}
            <span
              className={cn(
                "absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-jba-orange transition-opacity",
                active ? "opacity-100" : "opacity-0",
              )}
              aria-hidden
            />
          </Link>
        );
      })}
    </nav>
  );
}
