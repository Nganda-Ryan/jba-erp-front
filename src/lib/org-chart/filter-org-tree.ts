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

function memberSearchText(
  member: OrgTreeMemberDto,
  index?: Map<string, OrgChartPersonIndex>,
): string {
  const cached = index?.get(member.userId)?.searchText;
  if (cached !== undefined) return cached;
  const roleLabels = member.roles.map((code) => ROLE_LABELS[code] ?? code).join(" ");
  return normalizeOrgSearch(
    `${member.fullName} ${member.email} ${member.roles.join(" ")} ${roleLabels}`,
  );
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

function memberMatches(
  member: OrgTreeMemberDto,
  needle: string,
  showInactive: boolean,
  index?: Map<string, OrgChartPersonIndex>,
) {
  if (!showInactive && !member.isActive) return false;
  if (!needle) return true;
  return memberSearchText(member, index).includes(needle);
}

function poleMatches(
  pole: OrgTreePoleDto,
  needle: string,
  showInactive: boolean,
  index: Map<string, OrgChartPersonIndex> | undefined,
  departmentHit: boolean,
): { poleHit: boolean; members: OrgTreeMemberDto[] } {
  const leadName = pole.leadName ?? resolveName(index, pole.leadUserId);
  const poleHit =
    needle.length === 0 ||
    normalizeOrgSearch(`${pole.name} ${pole.code} ${leadName}`).includes(needle);
  const includeAllMembers = needle.length === 0 || poleHit || departmentHit;
  const members = pole.members.filter((member) => {
    if (!showInactive && !member.isActive) return false;
    if (includeAllMembers) return true;
    return memberMatches(member, needle, showInactive, index);
  });
  if (!needle) return { poleHit: true, members };
  if (poleHit || departmentHit) return { poleHit, members };
  if (members.length > 0) return { poleHit: false, members };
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
  const headName = department.headName ?? resolveName(index, department.headUserId);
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
    const { poleHit, members } = poleMatches(
      pole,
      needle,
      showInactive,
      index,
      departmentHit,
    );
    if (!needle && !showInactive && members.length === 0) continue;
    if (needle && !departmentHit && !poleHit && members.length === 0) continue;

    poles.push({ ...pole, members });
    if (needle && (departmentHit || poleHit || members.length > 0)) {
      expandedPoleIds.push(pole.id);
    }
    if (poleHit) highlightPoleIds.push(pole.id);
    if (needle) {
      for (const member of members) {
        if (
          departmentHit ||
          poleHit ||
          memberMatches(member, needle, showInactive, index)
        ) {
          highlightMemberIds.push(member.userId);
        }
      }
    }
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
      departments.push({
        ...department,
        poles: matched.poles,
      });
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
    return memberSearchText(member, index).includes(needle);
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
