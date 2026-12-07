import { cn } from "@/lib/utils";

/** Segment button baseline inside {@link OrgChartButtonGroup}. */
export const orgChartSegmentButtonClass =
  "rounded-md border border-transparent bg-transparent shadow-none";

/** Prefix label (ex. « Niveau »), non-interactive. */
export const orgChartSegmentLabelClass = cn(
  orgChartSegmentButtonClass,
  "pointer-events-none cursor-default text-muted-foreground hover:bg-transparent",
);

/** Active segment (Arbre, niveau, etc.). */
export function orgChartSegmentPressedClass(pressed: boolean): string {
  return cn(
    pressed &&
      "border-primary bg-card text-foreground shadow-sm hover:bg-card hover:text-foreground",
  );
}