import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const VARIANT_STYLES = {
  default: "text-muted-foreground hover:bg-muted hover:text-foreground",
  success:
    "text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/30",
  warning: "text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-900/30",
  danger: "text-destructive hover:bg-destructive/10",
} as const;

export function ContractHeaderActionButton({
  onClick,
  disabled,
  icon: Icon,
  label,
  variant = "default",
}: {
  onClick: () => void;
  disabled?: boolean;
  icon: LucideIcon;
  label: string;
  variant?: keyof typeof VARIANT_STYLES;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors disabled:opacity-50",
        VARIANT_STYLES[variant],
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {label}
    </button>
  );
}
