import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function ButtonGroup({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      className={cn(
        "inline-flex items-center [&>button:not(:first-child)]:rounded-l-none [&>button:not(:last-child)]:rounded-r-none [&>button:not(:first-child)]:border-l-0 [&>*:not(:first-child)]:rounded-l-none",
        className,
      )}
      {...props}
    />
  );
}
