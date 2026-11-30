"use client";

import { createContext, useContext } from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { Star } from "lucide-react";

import { AccountStatusBadge } from "@/components/common/AccountStatusBadge";
import { OrgChartPersonLabel } from "@/components/features/organization/chart/OrgChartPersonLabel";
import { RoleBadgeList } from "@/components/features/organization/chart/RoleBadge";
import { t } from "@/i18n/t";
import type {
  DepartmentNodeData,
  MemberNodeData,
  PoleNodeData,
  UnassignedNodeData,
} from "@/lib/org-chart/build-flow-layout";

type OrgChartFlowActions = {
  onToggleDepartment: (id: string) => void;
  onTogglePole: (id: string) => void;
  onOpenDepartment: (id: string) => void;
  onOpenPole: (id: string) => void;
  onSelectMember: (userId: string) => void;
};

export const OrgChartFlowActionsContext = createContext<OrgChartFlowActions | null>(null);

function useOrgChartFlowActions(): OrgChartFlowActions {
  const actions = useContext(OrgChartFlowActionsContext);
  if (!actions) {
    throw new Error("OrgChartFlowActions manquant");
  }
  return actions;
}

function cardClass(highlighted: boolean, selected = false): string {
  return `box-border overflow-hidden rounded-lg border bg-card p-3 shadow-sm ${
    selected ? "border-2 border-primary bg-primary/5" : "border-border"
  } ${highlighted ? "ring-2 ring-primary/30" : ""}`;
}

export function DepartmentFlowNode({
  data,
}: NodeProps<Node<DepartmentNodeData, "department">>) {
  const actions = useOrgChartFlowActions();

  return (
    <div className={cardClass(data.highlighted)} style={{ width: data.width, height: data.height }}>
      <Handle type="source" position={Position.Bottom} isConnectable={false} className="!size-1 !border-0 !bg-transparent" />
      <button
        type="button"
        className="nodrag nopan block max-w-full truncate text-left text-base font-semibold text-primary underline-offset-2 hover:underline"
        onClick={() => actions.onOpenDepartment(data.departmentId)}
      >
        {data.name}
      </button>
      {data.headName ? (
        <p className="mt-1 truncate text-xs text-muted-foreground">
          {t("org.chart.field.head")} : {data.headName}
        </p>
      ) : null}
      <p className="mt-1 text-xs text-muted-foreground">
        {t("org.chart.poleCount", undefined, { count: data.poleCount })}
      </p>
      <button
        type="button"
        className="nodrag nopan mt-2 text-xs text-muted-foreground underline"
        aria-label={data.expanded ? t("org.chart.collapseAll") : t("org.chart.expandAll")}
        aria-expanded={data.expanded}
        onClick={() => actions.onToggleDepartment(data.departmentId)}
      >
        {data.expanded ? "−" : "+"}
      </button>
    </div>
  );
}

export function PoleFlowNode({ data }: NodeProps<Node<PoleNodeData, "pole">>) {
  const actions = useOrgChartFlowActions();

  return (
    <div className={cardClass(data.highlighted)} style={{ width: data.width, height: data.height }}>
      <Handle type="target" position={Position.Top} isConnectable={false} className="!size-1 !border-0 !bg-transparent" />
      <Handle type="source" position={Position.Bottom} isConnectable={false} className="!size-1 !border-0 !bg-transparent" />
      <button
        type="button"
        className="nodrag nopan block max-w-full truncate text-left font-semibold text-primary underline-offset-2 hover:underline"
        onClick={() => actions.onOpenPole(data.poleId)}
      >
        {data.name}
      </button>
      <p className="mt-1 text-xs text-muted-foreground">
        {t("org.chart.memberCount", undefined, { count: data.memberCount })}
      </p>
      {data.leadName ? (
        <p className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-xs text-muted-foreground">
          <Star size={12} aria-hidden className="shrink-0 text-amber-600" />
          {t("org.chart.field.lead")} : {data.leadName}
        </p>
      ) : null}
      <button
        type="button"
        className="nodrag nopan mt-2 text-xs text-muted-foreground underline"
        aria-label={data.expanded ? t("org.chart.collapseAll") : t("org.chart.expandAll")}
        aria-expanded={data.expanded}
        onClick={() => actions.onTogglePole(data.poleId)}
      >
        {data.expanded ? "−" : "+"}
      </button>
    </div>
  );
}

export function MemberFlowNode({ data }: NodeProps<Node<MemberNodeData, "member">>) {
  const actions = useOrgChartFlowActions();

  return (
    <div style={{ width: data.width, height: data.height }}>
      <Handle type="target" position={Position.Top} isConnectable={false} className="!size-1 !border-0 !bg-transparent" />
      <button
        type="button"
        className={`nodrag nopan flex h-full w-full flex-col gap-1 text-left ${cardClass(data.highlighted, data.selected)} ${
          data.isActive ? "" : "opacity-60 saturate-50"
        }`}
        onClick={() => actions.onSelectMember(data.userId)}
      >
        <span className="flex flex-wrap items-center gap-2">
          <OrgChartPersonLabel fullName={data.fullName} />
          {!data.isActive ? <AccountStatusBadge isActive={false} /> : null}
          {data.isPoleLead ? (
            <span className="inline-flex items-center gap-0.5 text-xs font-medium text-amber-600">
              <Star size={12} aria-hidden className="fill-current" />
              {t("org.chart.leadBadge")}
            </span>
          ) : null}
        </span>
        {data.pmName ? (
          <span className="truncate text-xs text-muted-foreground">
            {t("org.chart.field.pm")} : {data.pmName}
          </span>
        ) : null}
        <RoleBadgeList roles={data.roles} />
      </button>
    </div>
  );
}

export function UnassignedFlowNode({
  data,
}: NodeProps<Node<UnassignedNodeData, "unassigned">>) {
  return (
    <div
      className="box-border flex items-center rounded-lg border border-dashed border-border bg-card px-3 text-sm font-semibold"
      style={{ width: data.width, height: data.height }}
    >
      <Handle type="source" position={Position.Bottom} isConnectable={false} className="!size-1 !border-0 !bg-transparent" />
      {data.label}
    </div>
  );
}

export const orgChartNodeTypes = {
  department: DepartmentFlowNode,
  pole: PoleFlowNode,
  member: MemberFlowNode,
  unassigned: UnassignedFlowNode,
};
