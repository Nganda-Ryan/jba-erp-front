/** Aligné sur `GET /api/v1/org/tree` (`orgTreeSchema`). */

export type OrgTreeMemberDto = {
  userId: string;
  fullName: string;
  email: string;
  isActive: boolean;
  roles: string[];
};

export type OrgTreePoleDto = {
  id: string;
  code: string;
  name: string;
  leadUserId: string | null;
  leadName: string | null;
  members: OrgTreeMemberDto[];
};

export type OrgTreeDepartmentDto = {
  id: string;
  code: string;
  name: string;
  headUserId: string | null;
  headName: string | null;
  poles: OrgTreePoleDto[];
};

export type OrgTreeDto = {
  departments: OrgTreeDepartmentDto[];
  unassignedMembers: OrgTreeMemberDto[];
};