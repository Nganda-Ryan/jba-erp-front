"use client";

import type { ComponentPropsWithoutRef } from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

export type ComboboxChipProps = {
  label: string;
  onRemove?: () => void;
  removeLabel?: string;
  disabled?: boolean;
  className?: string;
  mono?: boolean;
} & Omit<ComponentPropsWithoutRef<"span">, "children">;

export function ComboboxChip({
  label,
  onRemove,
  removeLabel = "Retirer",
  disabled = false,
  className,
  mono = false,
  ...props
}: ComboboxChipProps) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-sm font-medium text-foreground",
        className,
      )}
      {...props}
    >
      <span className={cn("min-w-0 truncate", mono && "font-mono")}>{label}</span>
      {onRemove ? (
        <button
          type="button"
          disabled={disabled}
          className="shrink-0 rounded-sm text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
          aria-label={removeLabel}
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
        >
          <X className="size-3.5" aria-hidden />
        </button>
      ) : null}
    </span>
  );
}
