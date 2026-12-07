import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function DetailCard({
  title,
  icon: Icon,
  action,
  children,
  className,
  contentColumns = 1,
  contentLayout = "fields",
}: {
  title: string;
  icon?: LucideIcon;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  contentColumns?: 1 | 2 | 3;
  contentLayout?: "fields" | "list";
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-card",
        className,
      )}
    >
      <header className="flex items-center gap-2.5 border-b border-border bg-muted px-4 py-3">
        {Icon ? (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-background text-muted-foreground shadow-sm ring-1 ring-border/80">
            <Icon className="size-4" aria-hidden />
          </span>
        ) : null}
        <h2 className="min-w-0 flex-1 text-sm font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>

      {contentLayout === "list" ? (
        <div className="p-3">{children}</div>
      ) : (
        <div className="p-3">
          <div
            className={cn(
              "rounded-lg border border-border/70 bg-muted/20 px-3",
              contentColumns === 3
                ? "grid grid-cols-1 divide-y divide-border/70 md:grid-cols-2 md:gap-x-6 md:divide-y-0 lg:grid-cols-3"
                : contentColumns === 2
                  ? "grid grid-cols-1 divide-y divide-border/70 lg:grid-cols-2 lg:gap-x-6 lg:divide-y-0"
                  : "divide-y divide-border/70",
            )}
          >
            {children}
          </div>
        </div>
      )}
    </section>
  );
}

export function DetailFieldRow({
  icon: Icon,
  label,
  value,
  valueClassName,
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  valueClassName?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start gap-3 py-2.5", className)}>
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-muted/40 text-muted-foreground ring-1 ring-border/60">
        <Icon className="size-3.5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground/90">
          {label}
        </p>
        <div className={cn("mt-0.5 text-sm font-medium text-foreground", valueClassName)}>
          {value || "-"}
        </div>
      </div>
    </div>
  );
}
