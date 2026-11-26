"use client";

import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { DashboardBone } from "@/components/dashboard/shared/DashboardBone";

export type DashboardKpiItem = {
  id: string;
  label: string;
  value: string | number;
  icon?: LucideIcon;
  tone?: "default" | "success" | "warning" | "danger" | "info";
};

const TONE: Record<NonNullable<DashboardKpiItem["tone"]>, string> = {
  default: "border-border bg-muted/50",
  success:
    "border-emerald-200 bg-emerald-50 dark:border-emerald-800/60 dark:bg-emerald-950/40",
  warning:
    "border-amber-200 bg-amber-50 dark:border-amber-800/60 dark:bg-amber-950/40",
  danger: "border-red-200 bg-red-50 dark:border-red-800/60 dark:bg-red-950/40",
  info: "border-sky-200 bg-sky-50 dark:border-sky-800/60 dark:bg-sky-950/40",
};

export function DashboardKpiStrip({
  items,
  isLoading,
  className,
}: {
  items: DashboardKpiItem[];
  isLoading?: boolean;
  className?: string;
}) {
  if (isLoading) {
    return (
      <div className={cn("grid grid-cols-2 gap-2 lg:grid-cols-4", className)}>
        {Array.from({ length: 4 }).map((_, i) => (
          <DashboardBone key={i} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("grid grid-cols-2 gap-2 lg:grid-cols-4", className)}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.id}
            className={cn(
              "flex min-h-14 items-center justify-between gap-2 rounded-lg border px-3 py-2",
              TONE[item.tone ?? "default"],
            )}
          >
            <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
              {Icon ? <Icon className="size-3.5 shrink-0" aria-hidden /> : null}
              <span className="truncate">{item.label}</span>
            </span>
            <span className="shrink-0 text-sm font-medium tabular-nums">
              {item.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}
