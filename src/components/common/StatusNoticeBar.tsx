import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const variantClasses = {
  info: "border-sky-200 bg-sky-50 text-sky-950 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-100",
  success:
    "border-green-200 bg-green-50 text-green-950 dark:border-green-900 dark:bg-green-950/40 dark:text-green-100",
  warning:
    "border-jba-orange/35 bg-jba-orange/12 text-foreground dark:border-jba-orange/40 dark:bg-jba-orange/15",
} as const;

export type StatusNoticeBarVariant = keyof typeof variantClasses;

type StatusNoticeBarProps = {
  message: string;
  variant?: StatusNoticeBarVariant;
  children?: ReactNode;
  className?: string;
};

export function StatusNoticeBar({
  message,
  variant = "info",
  children,
  className,
}: StatusNoticeBarProps) {
  return (
    <div
      role="status"
      className={cn(
        "flex w-full flex-col gap-3 rounded-xl border px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between",
        variantClasses[variant],
        className,
      )}
    >
      <p className="min-w-0 flex-1 leading-snug">{message}</p>
      {children ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>
      ) : null}
    </div>
  );
}