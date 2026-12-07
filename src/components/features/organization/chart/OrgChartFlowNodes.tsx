"use client";

import { createContext, useContext } from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";

import { OrgChartFlowCard } from "@/components/features/organization/chart/OrgChartFlowCard";
import { t } from "@/i18n/t";
import { ROLE_LABELS } from "@/lib/rbac/roles";
import { cn } from "@/lib/utils";
import type {
  DepartmentNodeData,
  MemberNodeData,
  PoleNodeData,
  UnassignedNodeData,
} from "@/lib/org-chart/build-flow-layout";

type OrgChartFlowActions = {
  hoverPathIds: Set<string> | null;
  onToggleDepartment: (id: string) => void;
  onTogglePole: (id: string) => void;
  onOpenDepartment: (id: string) => void;
  onOpenPole: (id: string) => void;
  onSelectMember: (userId: string) => void;
};

export const OrgChartFlowActionsContext = createContext<OrgChartFlowActions | null>(
  null,
);

function useOrgChartFlowActions(): OrgChartFlowActions {
  const actions = useContext(OrgChartFlowActionsContext);
  if (!actions) {
    throw new Error("OrgChartFlowActions manquant");
  }
  return actions;
}

function roleDetail(roles: string[]): string | null {
  if (roles.length === 0) {
    return t("org.chart.card.noRole");
  }
  return roles.map((code) => ROLE_LABELS[code] ?? code).join(", ");
}

function labeledPerson(
  fieldKey: "org.chart.field.head" | "org.chart.field.lead",
  name: string,
): string {
  return `${t(fieldKey)} : ${name}`;
}

export function DepartmentFlowNode({
  id,
  data,
}: NodeProps<Node<DepartmentNodeData, "department">>) {
  const actions = useOrgChartFlowActions();
  const hasChildren = data.poleCount > 0;

  return (
    <OrgChartFlowCard
      nodeId={id}
      width={data.width}
      height={data.height}
      depth={1}
      avatarLabel={data.headName ?? data.name}
      kindLabel={t("org.chart.card.kind.department")}
      childCount={data.poleCount}
      childSummaryKey="pole"
      title={data.name}
      detail={data.headName ? labeledPerson("org.chart.field.head", data.headName) : null}
      highlighted={data.highlighted}
      selected={false}
      hoverPathIds={actions.hoverPathIds}
      onTitleClick={() => actions.onOpenDepartment(data.departmentId)}
      expand={
        hasChildren
          ? {
              expanded: data.expanded,
              childCount: data.poleCount,
              collapseLabel: t("org.chart.node.collapse", undefined, {
                name: data.name,
              }),
              expandLabel: t("org.chart.node.expand", undefined, {
                name: data.name,
                count: String(data.poleCount),
              }),
              onToggle: () => actions.onToggleDepartment(data.departmentId),
            }
          : undefined
      }
      handles={
        <Handle
          type="source"
          position={Position.Bottom}
          isConnectable={false}
          className="!size-1 !border-0 !bg-transparent"
        />
      }
    />
  );
}

export function PoleFlowNode({
  id,
  data,
}: NodeProps<Node<PoleNodeData, "pole">>) {
  const actions = useOrgChartFlowActions();
  const hasChildren = data.memberCount > 0;

  return (
    <OrgChartFlowCard
      nodeId={id}
      width={data.width}
      height={data.height}
      depth={2}
      avatarLabel={data.leadName ?? data.name}
      kindLabel={t("org.chart.card.kind.pole")}
      childCount={data.memberCount}
      childSummaryKey="member"
      title={data.name}
      detail={data.leadName ? labeledPerson("org.chart.field.lead", data.leadName) : null}
      highlighted={data.highlighted}
      selected={false}
      hoverPathIds={actions.hoverPathIds}
      onTitleClick={() => actions.onOpenPole(data.poleId)}
      expand={
        hasChildren
          ? {
              expanded: data.expanded,
              childCount: data.memberCount,
              collapseLabel: t("org.chart.node.collapse", undefined, {
                name: data.name,
              }),
              expandLabel: t("org.chart.node.expand", undefined, {
                name: data.name,
                count: String(data.memberCount),
              }),
              onToggle: () => actions.onTogglePole(data.poleId),
            }
          : undefined
      }
      handles={
        <>
          <Handle
            type="target"
            position={Position.Top}
            isConnectable={false}
            className="!size-1 !border-0 !bg-transparent"
          />
          <Handle
            type="source"
            position={Position.Bottom}
            isConnectable={false}
            className="!size-1 !border-0 !bg-transparent"
          />
        </>
      }
    />
  );
}

export function MemberFlowNode({
  id,
  data,
}: NodeProps<Node<MemberNodeData, "member">>) {
  const actions = useOrgChartFlowActions();

  const detailParts = [roleDetail(data.roles)];
  if (data.isPoleLead) {
    detailParts.push(t("org.chart.leadBadge"));
  }
  if (!data.isActive) {
    detailParts.push(t("org.chart.list.inactive"));
  }

  return (
    <div style={{ width: data.width, minHeight: data.height }}>
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={false}
        className="!size-1 !border-0 !bg-transparent"
      />
      <button
        type="button"
        className={cn(
          "nodrag nopan w-full text-left",
          !data.isActive && "opacity-60 saturate-50",
        )}
        onClick={() => actions.onSelectMember(data.userId)}
      >
        <OrgChartFlowCard
          nodeId={id}
          width={data.width}
          height={data.height}
          depth={3}
          avatarLabel={data.fullName}
          kindLabel={t("org.chart.card.kind.member")}
          title={data.fullName}
          detail={detailParts.filter(Boolean).join(", ")}
          highlighted={data.highlighted}
          selected={data.selected}
          hoverPathIds={actions.hoverPathIds}
        />
      </button>
    </div>
  );
}

export function UnassignedFlowNode({
  id,
  data,
}: NodeProps<Node<UnassignedNodeData, "unassigned">>) {
  const actions = useOrgChartFlowActions();

  return (
    <div
      className={cn(
        "flex h-[84px] items-center rounded-[14px] border border-dashed border-border bg-card px-4 text-sm font-semibold",
        actions.hoverPathIds && !actions.hoverPathIds.has(id) && "opacity-40",
      )}
      style={{ width: data.width }}
    >
      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={false}
        className="!size-1 !border-0 !bg-transparent"
      />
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