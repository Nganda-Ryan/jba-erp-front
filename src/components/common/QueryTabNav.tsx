"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";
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
  variant = "default",
}: {
  ariaLabel: string;
  tabs: readonly QueryTab[];
  activeId: string;
  variant?: "default" | "detail";
}) {
  const isDetail = variant === "detail";

  return (
    <nav
      className={cn(
        "flex gap-0 overflow-x-auto border-b border-border",
        isDetail && "-mb-px",
      )}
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
              "relative inline-flex shrink-0 items-center whitespace-nowrap transition-colors",
              "focus-visible:ring-2 focus-visible:ring-jba-orange/50 focus-visible:outline-none",
              isDetail
                ? cn(
                    "gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium",
                    active
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )
                : cn(
                    "min-h-11 gap-2 px-3 text-sm",
                    active
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  ),
            )}
            aria-current={active ? "page" : undefined}
          >
            {Icon ? <Icon size={16} aria-hidden className="shrink-0" /> : null}
            {tab.label}
            {!isDetail ? (
              <span
                className={cn(
                  "absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-jba-orange transition-opacity",
                  active ? "opacity-100" : "opacity-0",
                )}
                aria-hidden
              />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

/** Squelette `variant="detail"` (onglets soulignés). */
export function QueryTabNavSkeleton({ tabCount = 1 }: { tabCount?: number }) {
  const safeCount = Math.max(1, Math.min(tabCount, 4));
  return (
    <div
      className="-mb-px flex gap-0 overflow-hidden border-b border-border"
      role="status"
      aria-label={t("layout.loading")}
    >
      {Array.from({ length: safeCount }, (_, index) => (
        <Skeleton
          key={index}
          className="mb-2 ml-4 h-9 w-24 shrink-0 first:ml-0"
          aria-hidden
        />
      ))}
    </div>
  );
}
