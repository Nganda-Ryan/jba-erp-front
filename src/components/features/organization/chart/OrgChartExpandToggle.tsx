import { cn } from "@/lib/utils";

type OrgChartExpandToggleProps = {
  expanded: boolean;
  childCount: number;
  label: string;
  onClick: () => void;
};

export function OrgChartExpandToggle({
  expanded,
  childCount,
  label,
  onClick,
}: OrgChartExpandToggleProps) {
  return (
    <button
      type="button"
      className={cn(
        "nodrag nopan absolute bottom-0 left-1/2 z-[2] grid size-7 -translate-x-1/2 translate-y-1/2 place-items-center rounded-full border-[1.5px] text-[13px] font-semibold transition-colors active:scale-95",
        expanded
          ? "border-border bg-card text-muted-foreground hover:border-primary hover:text-primary"
          : "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
      )}
      aria-expanded={expanded}
      aria-label={label}
      onClick={onClick}
    >
      {expanded ? (
        <span
          className="block h-0.5 w-2.5 rounded-full bg-current"
          aria-hidden
        />
      ) : (
        <span className="tabular-nums">{childCount}</span>
      )}
    </button>
  );
}