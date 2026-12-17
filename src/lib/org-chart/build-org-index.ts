import { normalizeOrgSearch } from "@/lib/org-chart/normalize-search";
import { ROLE_LABELS } from "@/lib/rbac/roles";
import type {
  OrgTreeDto,
  OrgTreeMemberDto,
} from "@/types/dto/organization/org-tree.dto";

export type OrgChartPersonIndex = {
  userId: string;
  fullName: string;
  email: string;
  isActive: boolean;
  departmentId: string | null;
  departmentName: string | null;
  poleId: string | null;
  poleName: string | null;
  leadUserId: string | null;
  leadName: string | null;
  roles: string[];
  /** Pre-normalized search haystack (name, email, role codes + labels). */
  searchText: string;
};

function memberSearchText(member: OrgTreeMemberDto): string {
  const roleLabels = member.roles.map((code) => ROLE_LABELS[code] ?? code).join(" ");
  return normalizeOrgSearch(
    `${member.fullName} ${member.email} ${member.roles.join(" ")} ${roleLabels}`,
  );
}

export function buildOrgIndex(tree: OrgTreeDto): Map<string, OrgChartPersonIndex> {
  const index = new Map<string, OrgChartPersonIndex>();

  const setMember = (
    member: OrgTreeMemberDto,
    departmentId: string | null,
    departmentName: string | null,
    poleId: string | null,
    poleName: string | null,
    leadUserId: string | null,
    leadName: string | null,
  ) => {
    index.set(member.userId, {
      userId: member.userId,
      fullName: member.fullName,
      email: member.email,
      isActive: member.isActive,
      departmentId,
      departmentName,
      poleId,
      poleName,
      leadUserId,
      leadName,
      roles: member.roles,
      searchText: memberSearchText(member),
    });
  };

  for (const department of tree.departments) {
    for (const pole of department.poles) {
      for (const member of pole.members) {
        setMember(
          member,
          department.id,
          department.name,
          pole.id,
          pole.name,
          pole.leadUserId,
          pole.leadName ?? null,
        );
      }
    }
  }

  for (const member of tree.unassignedMembers) {
    setMember(member, null, null, null, null, null, null);
  }

  return index;
}

export function resolvePersonName(
  index: Map<string, OrgChartPersonIndex>,
  userId: string | null | undefined,
): string | null {
  if (!userId) return null;
  return index.get(userId)?.fullName ?? null;
}
