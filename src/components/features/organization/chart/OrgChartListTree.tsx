import { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  ChevronDown,
  ChevronRight,
  Network,
  UserRound,
} from "lucide-react";
import { Tree, type NodeRendererProps } from "react-arborist";

import { AccountStatusBadge } from "@/components/common/AccountStatusBadge";
import { RoleBadgeList } from "@/components/features/organization/chart/RoleBadge";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n/t";
import {
  orgChartListMemberCountLabel,
  orgChartListPeopleCountLabel,
} from "@/lib/org-chart/org-chart-count-label";
import { cn } from "@/lib/utils";
import type { OrgChartPersonIndex } from "@/lib/org-chart/build-org-index";
import type { OrgTreeDto, OrgTreeMemberDto } from "@/types/dto/organization/org-tree.dto";

type ListNode = {
  id: string;
  label: string;
  kind: "department" | "pole" | "member" | "unassigned";
  detail?: string;
  count?: number;
  userId?: string;
  leadUserId?: string | null;
  roles?: string[];
  active?: boolean;
  children?: ListNode[];
};

function toListData(
  tree: OrgTreeDto,
  index: Map<string, OrgChartPersonIndex>,
): ListNode[] {
  const memberNode = (member: OrgTreeMemberDto): ListNode => ({
    id: `member:${member.userId}`,
    label: member.fullName,
    detail: member.email,
    kind: "member",
    userId: member.userId,
    roles: member.roles,
    active: member.isActive,
  });

  const departments: ListNode[] = tree.departments.map((department) => ({
    id: `department:${department.id}`,
    label: department.name,
    detail:
      department.headName ??
      index.get(department.headUserId ?? "")?.fullName ??
      undefined,
    kind: "department",
    count: department.poles.reduce((total, pole) => total + pole.members.length, 0),
    children: department.poles.map((pole) => ({
      id: `pole:${pole.id}`,
      label: pole.name,
      detail:
        pole.leadName ?? index.get(pole.leadUserId ?? "")?.fullName ?? undefined,
      kind: "pole",
      leadUserId: pole.leadUserId,
      count: pole.members.length,
      children: pole.members.map(memberNode),
    })),
  }));

  if (tree.unassignedMembers.length) {
    departments.push({
      id: "unassigned",
      label: t("org.chart.unassignedPeople"),
      kind: "unassigned",
      count: tree.unassignedMembers.length,
      children: tree.unassignedMembers.map(memberNode),
    });
  }
  return departments;
}

function initials(label: string): string {
  return label.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toLocaleUpperCase();
}

function isListNodeHighlighted(
  data: ListNode,
  highlightDepartmentIds: Set<string>,
  highlightPoleIds: Set<string>,
  highlightMemberIds: Set<string>,
): boolean {
  if (data.kind === "member" && data.userId) {
    return highlightMemberIds.has(data.userId);
  }
  if (data.kind === "department") {
    return highlightDepartmentIds.has(data.id.slice("department:".length));
  }
  if (data.kind === "pole") {
    return highlightPoleIds.has(data.id.slice("pole:".length));
  }
  if (data.kind === "unassigned" && highlightMemberIds.size > 0) {
    return true;
  }
  return false;
}

function ListRow({
  node,
  style,
  onOpenDepartment,
  onOpenPole,
  onSelectMember,
  highlightDepartmentIds,
  highlightPoleIds,
  highlightMemberIds,
}: NodeRendererProps<ListNode> & {
  onOpenDepartment: (id: string) => void;
  onOpenPole: (id: string) => void;
  onSelectMember: (id: string) => void;
  highlightDepartmentIds: Set<string>;
  highlightPoleIds: Set<string>;
  highlightMemberIds: Set<string>;
}) {
  const data = node.data;
  const isMember = data.kind === "member";
  const isDepartment = data.kind === "department" || data.kind === "unassigned";
  const highlighted = isListNodeHighlighted(
    data,
    highlightDepartmentIds,
    highlightPoleIds,
    highlightMemberIds,
  );
  const Icon = isDepartment ? Building2 : data.kind === "pole" ? Network : UserRound;
  const accessibleToggle = node.isInternal
    ? node.isOpen ? t("org.chart.list.collapse", undefined, { name: data.label }) : t("org.chart.list.expand", undefined, { name: data.label })
    : undefined;

  return (
    <div style={style} className="box-border flex items-center px-3">
      <div
        className={cn(
          "group flex h-14 min-w-0 items-center gap-2 rounded-lg px-3 transition-colors",
          isDepartment && "font-semibold",
          highlighted && "border border-primary/40 bg-primary/5",
          !highlighted && data.kind === "pole" && "hover:bg-muted/40",
          !highlighted && isMember && "hover:bg-orange-50/70",
        )}
        style={{ marginLeft: Math.max(0, node.level - 1) * 28 }}
      >
        {node.isInternal ? (
          <button
            type="button"
            className="grid size-11 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={accessibleToggle}
            aria-expanded={node.isOpen}
            onClick={node.toggle}
          >
            {node.isOpen ? <ChevronDown size={17} /> : <ChevronRight size={17} />}
          </button>
        ) : <span className="w-11 shrink-0" aria-hidden />}

        {isMember ? (
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-foreground">
            {initials(data.label)}
          </span>
        ) : (
          <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", isDepartment ? "bg-orange-100 text-orange-800" : "bg-muted text-muted-foreground")}>
            <Icon size={17} aria-hidden />
          </span>
        )}

        <button
          type="button"
          className="flex min-w-0 flex-1 flex-col justify-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => {
            if (data.kind === "department") onOpenDepartment(data.id.slice("department:".length));
            else if (data.kind === "pole") onOpenPole(data.id.slice("pole:".length));
            else if (data.userId) onSelectMember(data.userId);
            else if (node.isInternal) node.toggle();
          }}
        >
          <span className={cn("truncate text-sm", isDepartment && "font-semibold", data.kind === "pole" && "font-medium", isMember && "font-medium")}>
            {data.label}
          </span>
          {data.detail ? (
            <span className="mt-0.5 truncate text-xs text-muted-foreground">
              {isMember ? data.detail : <>{data.kind === "department" ? t("org.chart.field.head") : t("org.chart.field.lead")} : {data.detail}</>}
            </span>
          ) : null}
        </button>

        {isMember ? (
          <div className="hidden max-w-[40%] shrink-0 items-center gap-2 md:flex">
            <RoleBadgeList roles={data.roles ?? []} />
            {data.active === false ? <AccountStatusBadge isActive={false} /> : null}
          </div>
        ) : data.count !== undefined ? (
          <span className="shrink-0 rounded-full bg-background px-2.5 py-1 text-xs tabular-nums text-muted-foreground">
            {isDepartment
              ? orgChartListPeopleCountLabel(data.count)
              : orgChartListMemberCountLabel(data.count)}
          </span>
        ) : null}

        {isMember ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            aria-label={t("org.chart.list.openPerson", undefined, { name: data.label })}
            onClick={() => data.userId && onSelectMember(data.userId)}
          >
            <ChevronRight size={17} aria-hidden />
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function buildSearchOpenState(
  expandedDepartmentIds: Set<string>,
  expandedPoleIds: Set<string>,
  includeUnassigned: boolean,
): Record<string, boolean> {
  const state: Record<string, boolean> = {};
  for (const id of expandedDepartmentIds) {
    state[`department:${id}`] = true;
  }
  for (const id of expandedPoleIds) {
    state[`pole:${id}`] = true;
  }
  if (includeUnassigned) {
    state.unassigned = true;
  }
  return state;
}

export function OrgChartListTree({
  tree,
  index,
  searchActive,
  expandedDepartmentIds,
  expandedPoleIds,
  highlightDepartmentIds,
  highlightPoleIds,
  highlightMemberIds,
  onOpenDepartment,
  onOpenPole,
  onSelectMember,
}: {
  tree: OrgTreeDto;
  index: Map<string, OrgChartPersonIndex>;
  searchActive: boolean;
  expandedDepartmentIds: Set<string>;
  expandedPoleIds: Set<string>;
  highlightDepartmentIds: Set<string>;
  highlightPoleIds: Set<string>;
  highlightMemberIds: Set<string>;
  onOpenDepartment: (id: string) => void;
  onOpenPole: (id: string) => void;
  onSelectMember: (userId: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(480);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setHeight(Math.max(320, Math.floor(entry.contentRect.height)));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);
  const data = useMemo(() => toListData(tree, index), [tree, index]);

  const searchOpenState = useMemo(
    () =>
      searchActive
        ? buildSearchOpenState(
            expandedDepartmentIds,
            expandedPoleIds,
            tree.unassignedMembers.length > 0,
          )
        : {},
    [
      expandedDepartmentIds,
      expandedPoleIds,
      searchActive,
      tree.unassignedMembers.length,
    ],
  );

  const treeRemountKey = searchActive
    ? `search:${Object.keys(searchOpenState).sort().join("|")}`
    : "browse";

  return (
    <div ref={containerRef} className="h-[min(68vh,640px)] min-h-[480px] w-full overflow-hidden rounded-xl border bg-card">
      <Tree<ListNode>
        key={treeRemountKey}
        data={data}
        idAccessor="id"
        childrenAccessor="children"
        openByDefault={false}
        initialOpenState={searchOpenState}
        width="100%"
        height={height}
        rowHeight={64}
        indent={28}
        paddingTop={0}
        paddingBottom={0}
        disableDrag
        disableDrop
        disableEdit
        disableMultiSelection
        aria-label={t("org.chart.list.label")}
      >
        {(props) => (
          <ListRow
            {...props}
            highlightDepartmentIds={highlightDepartmentIds}
            highlightPoleIds={highlightPoleIds}
            highlightMemberIds={highlightMemberIds}
            onOpenDepartment={onOpenDepartment}
            onOpenPole={onOpenPole}
            onSelectMember={onSelectMember}
          />
        )}
      </Tree>
    </div>
  );
}
