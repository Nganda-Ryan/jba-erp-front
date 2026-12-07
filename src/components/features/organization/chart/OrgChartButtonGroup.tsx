import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

/** Segmented control for org chart toolbar (full border on active segment). */
export function OrgChartButtonGroup({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="org-chart-button-group"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-border bg-muted/50 p-0.5",
        className,
      )}
      {...props}
    />
  );
}