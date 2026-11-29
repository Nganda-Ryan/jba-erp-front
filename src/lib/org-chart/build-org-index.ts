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
  pmUserId: string | null;
  roles: string[];
};

export function buildOrgIndex(tree: OrgTreeDto): Map<string, OrgChartPersonIndex> {
  const index = new Map<string, OrgChartPersonIndex>();

  const setMember = (
    member: OrgTreeMemberDto,
    departmentId: string | null,
    departmentName: string | null,
    poleId: string | null,
    poleName: string | null,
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
      leadUserId: member.leadUserId,
      pmUserId: member.pmUserId,
      roles: member.roles,
    });
  };

  for (const department of tree.departments) {
    for (const pole of department.poles) {
      for (const member of pole.members) {
        setMember(member, department.id, department.name, pole.id, pole.name);
      }
    }
  }

  for (const member of tree.unassignedMembers) {
    setMember(member, null, null, null, null);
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