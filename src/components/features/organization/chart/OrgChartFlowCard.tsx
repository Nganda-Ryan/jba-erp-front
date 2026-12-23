import type { ReactNode } from "react";

import { OrgChartExpandToggle } from "@/components/features/organization/chart/OrgChartExpandToggle";
import { useOrgChartFlowHoverPathIds } from "@/components/features/organization/chart/org-chart-flow-context";
import {
  orgChartMemberCountLabel,
  orgChartPoleCountLabel,
} from "@/lib/org-chart/org-chart-count-label";
import { orgChartInitials } from "@/lib/org-chart/org-chart-initials";
import { cn } from "@/lib/utils";

type OrgChartFlowCardProps = {
  nodeId: string;
  width: number;
  height?: number;
  depth: 1 | 2 | 3 | 4;
  avatarLabel: string;
  kindLabel: string;
  childCount?: number;
  childSummaryKey?: "pole" | "member";
  title: string;
  detail?: string | null;
  highlighted: boolean;
  selected: boolean;
  onTitleClick?: () => void;
  expand?: {
    expanded: boolean;
    childCount: number;
    collapseLabel: string;
    expandLabel: string;
    onToggle: () => void;
  };
  handles?: ReactNode;
  footer?: ReactNode;
};

function childSummary(count: number, key: "pole" | "member"): string {
  if (count <= 0) return "";
  return key === "pole"
    ? orgChartPoleCountLabel(count)
    : orgChartMemberCountLabel(count);
}

export function OrgChartFlowCard({
  nodeId,
  width,
  height = 84,
  depth,
  avatarLabel,
  kindLabel,
  childCount = 0,
  childSummaryKey,
  title,
  detail,
  highlighted,
  selected,
  onTitleClick,
  expand,
  handles,
  footer,
}: OrgChartFlowCardProps) {
  const hoverPathIds = useOrgChartFlowHoverPathIds();
  const onPath = !hoverPathIds || hoverPathIds.has(nodeId);
  const summary =
    childCount > 0 && childSummaryKey
      ? childSummary(childCount, childSummaryKey)
      : "";
  const metaLine = summary ? `${kindLabel}, ${summary}` : kindLabel;

  const shell = (
    <div
      className={cn(
        "relative box-border flex items-center gap-3 overflow-visible rounded-[14px] border border-border bg-card px-4 shadow-sm transition-[border-color,box-shadow,opacity]",
        depth === 1 && "shadow-md",
        (selected || highlighted) && "border-primary bg-primary/5",
        hoverPathIds && onPath && "border-primary",
        hoverPathIds && !onPath && "opacity-40",
      )}
      style={{ width, height }}
    >
      {handles}
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-[13px] font-semibold text-muted-foreground"
      >
        {orgChartInitials(avatarLabel)}
      </span>
      <div className="min-w-0 flex-1">
        <small className="block truncate text-xs leading-4 text-muted-foreground">
          {metaLine}
        </small>
        {onTitleClick ? (
          <button
            type="button"
            className="nodrag nopan mt-0.5 block w-full truncate text-left text-[15px] font-semibold leading-5 text-foreground underline-offset-2 hover:underline"
            onClick={onTitleClick}
          >
            {title}
          </button>
        ) : (
          <h3 className="mt-0.5 truncate text-[15px] font-semibold leading-5 text-foreground">
            {title}
          </h3>
        )}
        {detail ? (
          <p className="mt-0.5 truncate text-[13px] leading-[18px] text-muted-foreground">
            {detail}
          </p>
        ) : null}
        {footer}
      </div>
      {expand ? (
        <OrgChartExpandToggle
          expanded={expand.expanded}
          childCount={expand.childCount}
          label={expand.expanded ? expand.collapseLabel : expand.expandLabel}
          onClick={expand.onToggle}
        />
      ) : null}
    </div>
  );

  return shell;
}