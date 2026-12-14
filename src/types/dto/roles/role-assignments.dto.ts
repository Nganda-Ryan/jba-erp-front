export type RoleScopeType = "GLOBAL" | "DEPARTMENT" | "POLE" | "PROJECT";

export type RoleAssignmentDto = {
  id: string;
  userId: string;
  roleId: string;
  scopeType: RoleScopeType;
  scopeId: string | null;
  isDelegate: boolean;
  validFrom: string;
  validTo: string | null;
  createdByUserId: string | null;
  createdAt: string;
};

export type RoleAssignmentListQueryDto = {
  active?: boolean;
};

export type CreateRoleAssignmentBodyDto = {
  roleId: string;
  scopeType: RoleScopeType;
  scopeId?: string | null;
  validFrom?: string;
  validTo?: string | null;
  replaceAssignmentId?: string;
};

export type PatchRoleAssignmentBodyDto = {
  roleId?: string;
  scopeType?: RoleScopeType;
  scopeId?: string | null;
  validFrom?: string;
  validTo?: string | null;
};
