import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export const MARKETING_RULE_BORDER_CLASS =
  "border-[#e6ebf1] dark:border-gray-800";

export function MarketingBleedRule({
  className,
  position = "top",
}: {
  className?: string;
  position?: "top" | "bottom";
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 z-10 h-0",
        position === "top" ? "top-0" : "bottom-0",
        className,
      )}
    >
      <div
        className={cn(
          "absolute left-1/2 w-screen -translate-x-1/2 border-t",
          MARKETING_RULE_BORDER_CLASS,
        )}
      />
    </div>
  );
}

export function MarketingFullBleed({
  children,
  className,
  as: Comp = "div",
  id,
  "aria-labelledby": ariaLabelledBy,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section";
  id?: string;
  "aria-labelledby"?: string;
}) {
  return (
    <Comp
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "relative left-1/2 w-screen max-w-none -translate-x-1/2",
        className,
      )}
    >
      {children}
    </Comp>
  );
}
