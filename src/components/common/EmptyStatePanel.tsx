import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type EmptyStatePanelProps = {
  message: string;
  children?: ReactNode;
  className?: string;
};

export function EmptyStatePanel({ message, children, className }: EmptyStatePanelProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center",
        className,
      )}
    >
      <p className="text-sm text-muted-foreground">{message}</p>
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}