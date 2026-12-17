import { Position, type Edge, type Node } from "@xyflow/react";

import { resolvePersonName, type OrgChartPersonIndex } from "@/lib/org-chart/build-org-index";
import type {
  OrgTreeDto,
  OrgTreeMemberDto,
} from "@/types/dto/organization/org-tree.dto";

const GAP_X = 24;
const GAP_Y = 72;
const DEPARTMENT_WIDTH = 300;
const POLE_WIDTH = 280;
const MEMBER_WIDTH = 260;
const CARD_HEIGHT = 84;
const UNASSIGNED_WIDTH = 220;

export type DepartmentNodeData = {
  departmentId: string;
  name: string;
  headName: string | null;
  poleCount: number;
  descendantCount: number;
  expanded: boolean;
  highlighted: boolean;
  width: number;
  height: number;
};

export type PoleNodeData = {
  poleId: string;
  name: string;
  leadName: string | null;
  memberCount: number;
  descendantCount: number;
  expanded: boolean;
  highlighted: boolean;
  width: number;
  height: number;
};

export type MemberNodeData = {
  userId: string;
  fullName: string;
  isActive: boolean;
  isPoleLead: boolean;
  roles: string[];
  highlighted: boolean;
  selected: boolean;
  width: number;
  height: number;
};

export type UnassignedNodeData = {
  label: string;
  width: number;
  height: number;
};

export type OrgFlowNode =
  | Node<DepartmentNodeData, "department">
  | Node<PoleNodeData, "pole">
  | Node<MemberNodeData, "member">
  | Node<UnassignedNodeData, "unassigned">;

export type OrgFlowGraph = {
  nodes: OrgFlowNode[];
  edges: Edge[];
};

type LayoutItem = {
  node: OrgFlowNode;
  children: LayoutItem[];
};

function departmentDescendantCount(
  poles: OrgTreeDepartmentDto["poles"],
): number {
  return poles.reduce((sum, pole) => sum + 1 + pole.members.length, 0);
}

function memberHeight(): number {
  return CARD_HEIGHT;
}

type OrgTreeDepartmentDto = OrgTreeDto["departments"][number];

function subtreeSize(item: LayoutItem): { width: number; height: number } {
  const { width, height } = item.node.data;
  if (item.children.length === 0) return { width, height };

  const childSizes = item.children.map(subtreeSize);
  const childrenWidth =
    childSizes.reduce((sum, size) => sum + size.width, 0) +
    GAP_X * (item.children.length - 1);
  const childrenHeight = Math.max(...childSizes.map((size) => size.height));

  return {
    width: Math.max(width, childrenWidth),
    height: height + GAP_Y + childrenHeight,
  };
}

function place(
  item: LayoutItem,
  left: number,
  top: number,
  nodes: OrgFlowNode[],
  edges: Edge[],
): void {
  const size = subtreeSize(item);
  const { width, height } = item.node.data;
  nodes.push({
    ...item.node,
    position: {
      x: left + (size.width - width) / 2,
      y: top,
    },
  });

  if (item.children.length === 0) return;

  const childSizes = item.children.map(subtreeSize);
  const childrenWidth =
    childSizes.reduce((sum, childSize) => sum + childSize.width, 0) +
    GAP_X * (item.children.length - 1);
  let cursor = left + (size.width - childrenWidth) / 2;
  const childTop = top + height + GAP_Y;

  item.children.forEach((child, index) => {
    edges.push({
      id: `${item.node.id}-${child.node.id}`,
      source: item.node.id,
      target: child.node.id,
      type: "smoothstep",
    });
    place(child, cursor, childTop, nodes, edges);
    cursor += childSizes[index].width + GAP_X;
  });
}

function memberNode(
  member: OrgTreeMemberDto,
  poleLeadUserId: string | null,
  index: Map<string, OrgChartPersonIndex>,
  highlighted: boolean,
  selectedMemberId: string | null,
): LayoutItem {
  const width = MEMBER_WIDTH;
  const height = memberHeight();
  return {
    node: {
      id: `member:${member.userId}`,
      type: "member",
      position: { x: 0, y: 0 },
      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,
      width,
      height,
      data: {
        userId: member.userId,
        fullName: member.fullName,
        isActive: member.isActive,
        isPoleLead: poleLeadUserId === member.userId,
        roles: member.roles,
        highlighted,
        selected: selectedMemberId === member.userId,
        width,
        height,
      },
    },
    children: [],
  };
}

export function buildOrgFlowGraph(input: {
  tree: OrgTreeDto;
  index: Map<string, OrgChartPersonIndex>;
  expandedDepartmentIds: Set<string>;
  expandedPoleIds: Set<string>;
  highlightDepartmentIds: Set<string>;
  highlightPoleIds: Set<string>;
  highlightMemberIds: Set<string>;
  selectedMemberId: string | null;
  unassignedLabel: string;
}): OrgFlowGraph {
  const roots: LayoutItem[] = input.tree.departments.map((department) => {
    const expanded = input.expandedDepartmentIds.has(department.id);
    const headName =
      department.headName ?? resolvePersonName(input.index, department.headUserId);
    const width = DEPARTMENT_WIDTH;
    const height = CARD_HEIGHT;
    const descendantCount = departmentDescendantCount(department.poles);
    const children: LayoutItem[] = expanded
      ? department.poles.map((pole) => {
          const poleExpanded = input.expandedPoleIds.has(pole.id);
          const leadName =
            pole.leadName ?? resolvePersonName(input.index, pole.leadUserId);
          const poleWidth = POLE_WIDTH;
          const poleNodeHeight = CARD_HEIGHT;
          return {
            node: {
              id: `pole:${pole.id}`,
              type: "pole",
              position: { x: 0, y: 0 },
              sourcePosition: Position.Bottom,
              targetPosition: Position.Top,
              width: poleWidth,
              height: poleNodeHeight,
              data: {
                poleId: pole.id,
                name: pole.name,
                leadName,
                memberCount: pole.members.length,
                descendantCount: pole.members.length,
                expanded: poleExpanded,
                highlighted: input.highlightPoleIds.has(pole.id),
                width: poleWidth,
                height: poleNodeHeight,
              },
            },
            children: poleExpanded
              ? pole.members.map((member) =>
                  memberNode(
                    member,
                    pole.leadUserId,
                    input.index,
                    input.highlightMemberIds.has(member.userId),
                    input.selectedMemberId,
                  ),
                )
              : [],
          };
        })
      : [];

    return {
      node: {
        id: `department:${department.id}`,
        type: "department",
        position: { x: 0, y: 0 },
        sourcePosition: Position.Bottom,
        targetPosition: Position.Top,
        width,
        height,
        data: {
          departmentId: department.id,
          name: department.name,
          headName,
          poleCount: department.poles.length,
          descendantCount,
          expanded,
          highlighted: input.highlightDepartmentIds.has(department.id),
          width,
          height,
        },
      },
      children,
    };
  });

  if (input.tree.unassignedMembers.length > 0) {
    const width = UNASSIGNED_WIDTH;
    const height = 44;
    roots.push({
      node: {
        id: "unassigned",
        type: "unassigned",
        position: { x: 0, y: 0 },
        sourcePosition: Position.Bottom,
        targetPosition: Position.Top,
        width,
        height,
        data: {
          label: input.unassignedLabel,
          width,
          height,
        },
      },
      children: input.tree.unassignedMembers.map((member) =>
        memberNode(
          member,
          null,
          input.index,
          input.highlightMemberIds.has(member.userId),
          input.selectedMemberId,
        ),
      ),
    });
  }

  const nodes: OrgFlowNode[] = [];
  const edges: Edge[] = [];
  let cursor = 0;
  let forestHeight = 0;

  const departmentRoots = roots.filter((root) => root.node.type !== "unassigned");
  const unassignedRoot = roots.find((root) => root.node.type === "unassigned");

  for (const root of departmentRoots) {
    const size = subtreeSize(root);
    place(root, cursor, 0, nodes, edges);
    cursor += size.width + GAP_X;
    forestHeight = Math.max(forestHeight, size.height);
  }

  if (unassignedRoot) {
    const size = subtreeSize(unassignedRoot);
    const forestWidth = departmentRoots.length === 0 ? 0 : cursor - GAP_X;
    const left = Math.max(0, (forestWidth - size.width) / 2);
    const top = departmentRoots.length === 0 ? 0 : forestHeight + GAP_Y;
    place(unassignedRoot, left, top, nodes, edges);
  }

  return { nodes, edges };
}
