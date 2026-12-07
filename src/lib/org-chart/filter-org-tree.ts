import type { OrgChartPersonIndex } from "@/lib/org-chart/build-org-index";
import { normalizeOrgSearch } from "@/lib/org-chart/normalize-search";
import { ROLE_LABELS } from "@/lib/rbac/roles";
import type {
  OrgTreeDepartmentDto,
  OrgTreeDto,
  OrgTreeMemberDto,
  OrgTreePoleDto,
} from "@/types/dto/organization/org-tree.dto";

function resolveName(
  index: Map<string, OrgChartPersonIndex> | undefined,
  userId: string | null | undefined,
): string {
  if (!userId || !index) return "";
  return index.get(userId)?.fullName ?? "";
}

function memberHaystack(member: OrgTreeMemberDto): string {
  const roleLabels = member.roles.map((code) => ROLE_LABELS[code] ?? code).join(" ");
  return `${member.fullName} ${member.email} ${member.roles.join(" ")} ${roleLabels}`;
}

export type OrgTreeFilterResult = {
  tree: OrgTreeDto;
  expandedDepartmentIds: Set<string>;
  expandedPoleIds: Set<string>;
  highlightDepartmentIds: Set<string>;
  highlightPoleIds: Set<string>;
  highlightMemberIds: Set<string>;
  hasQuery: boolean;
  isEmpty: boolean;
};

function memberMatches(member: OrgTreeMemberDto, needle: string, showInactive: boolean) {
  if (!showInactive && !member.isActive) return false;
  if (!needle) return true;
  return normalizeOrgSearch(memberHaystack(member)).includes(needle);
}

function poleMatches(
  pole: OrgTreePoleDto,
  needle: string,
  showInactive: boolean,
  index?: Map<string, OrgChartPersonIndex>,
): { poleHit: boolean; members: OrgTreeMemberDto[] } {
  const leadName = resolveName(index, pole.leadUserId);
  const poleHit =
    needle.length === 0 ||
    normalizeOrgSearch(`${pole.name} ${pole.code} ${leadName}`).includes(needle);
  const members = pole.members.filter((member) => {
    if (!showInactive && !member.isActive) return false;
    if (!needle) return true;
    return poleHit || memberMatches(member, needle, showInactive);
  });
  const hasMembers = members.length > 0;
  if (!needle) return { poleHit: true, members };
  if (poleHit) return { poleHit: true, members: pole.members.filter((m) => showInactive || m.isActive) };
  if (hasMembers) return { poleHit: false, members };
  return { poleHit: false, members: [] };
}

function departmentMatches(
  department: OrgTreeDepartmentDto,
  needle: string,
  showInactive: boolean,
  index?: Map<string, OrgChartPersonIndex>,
): {
  departmentHit: boolean;
  poles: OrgTreePoleDto[];
  expandedPoleIds: string[];
  highlightPoleIds: string[];
  highlightMemberIds: string[];
} {
  const headName = resolveName(index, department.headUserId);
  const departmentHit =
    needle.length === 0 ||
    normalizeOrgSearch(`${department.name} ${department.code} ${headName}`).includes(
      needle,
    );
  const poles: OrgTreePoleDto[] = [];
  const expandedPoleIds: string[] = [];
  const highlightPoleIds: string[] = [];
  const highlightMemberIds: string[] = [];

  for (const pole of department.poles) {
    const { poleHit, members } = poleMatches(pole, needle, showInactive, index);
    if (!needle && members.length === 0 && !showInactive) {
      const activeMembers = pole.members.filter((m) => m.isActive);
      if (activeMembers.length === 0) continue;
    }
    if (needle && !departmentHit && !poleHit && members.length === 0) continue;

    poles.push({ ...pole, members });
    if (needle && (departmentHit || poleHit || members.length > 0)) {
      expandedPoleIds.push(pole.id);
    }
    if (poleHit) highlightPoleIds.push(pole.id);
    for (const member of members) {
      if (needle && (departmentHit || poleHit || memberMatches(member, needle, showInactive))) {
        highlightMemberIds.push(member.userId);
      }
    }
  }

  if (!needle) {
    return {
      departmentHit: true,
      poles: department.poles.map((pole) => ({
        ...pole,
        members: pole.members.filter((m) => showInactive || m.isActive),
      })),
      expandedPoleIds: [],
      highlightPoleIds: [],
      highlightMemberIds: [],
    };
  }

  return { departmentHit, poles, expandedPoleIds, highlightPoleIds, highlightMemberIds };
}

export function filterOrgTree(
  source: OrgTreeDto,
  query: string,
  showInactive: boolean,
  departmentId = "",
  index?: Map<string, OrgChartPersonIndex>,
): OrgTreeFilterResult {
  const needle = normalizeOrgSearch(query);
  const hasQuery = needle.length > 0;

  const expandedDepartmentIds = new Set<string>();
  const expandedPoleIds = new Set<string>();
  const highlightDepartmentIds = new Set<string>();
  const highlightPoleIds = new Set<string>();
  const highlightMemberIds = new Set<string>();

  const departments: OrgTreeDepartmentDto[] = [];

  for (const department of source.departments) {
    if (departmentId && department.id !== departmentId) continue;
    const matched = departmentMatches(department, needle, showInactive, index);
    if (!hasQuery) {
      departments.push(matched.poles.length > 0 ? { ...department, poles: matched.poles } : { ...department, poles: matched.poles });
      continue;
    }
    if (matched.poles.length === 0 && !matched.departmentHit) continue;

    departments.push({ ...department, poles: matched.poles });
    if (matched.departmentHit) highlightDepartmentIds.add(department.id);
    if (hasQuery && (matched.departmentHit || matched.poles.length > 0)) {
      expandedDepartmentIds.add(department.id);
    }
    for (const poleId of matched.expandedPoleIds) expandedPoleIds.add(poleId);
    for (const poleId of matched.highlightPoleIds) highlightPoleIds.add(poleId);
    for (const userId of matched.highlightMemberIds) highlightMemberIds.add(userId);
  }

  const unassignedMembers = source.unassignedMembers.filter((member) => {
    if (departmentId) return false;
    if (!showInactive && !member.isActive) return false;
    if (!hasQuery) return true;
    return normalizeOrgSearch(memberHaystack(member)).includes(needle);
  });

  for (const member of unassignedMembers) {
    if (hasQuery) highlightMemberIds.add(member.userId);
  }

  const tree: OrgTreeDto = { departments, unassignedMembers };
  const isEmpty =
    departments.every((d) => d.poles.every((p) => p.members.length === 0)) &&
    unassignedMembers.length === 0;

  return {
    tree,
    expandedDepartmentIds,
    expandedPoleIds,
    highlightDepartmentIds,
    highlightPoleIds,
    highlightMemberIds,
    hasQuery,
    isEmpty,
  };
}
