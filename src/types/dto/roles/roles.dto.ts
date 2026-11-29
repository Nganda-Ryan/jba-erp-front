/** Contrats alignés sur `@jba/shared-contracts` (core-api). */

export type RoleDto = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  permissions: string[];
  isSystem: boolean;
  assignmentCount?: number;
};

export type RoleListItemDto = RoleDto & {
  assignmentCount: number;
};

export type CreateRoleBodyDto = {
  code: string;
  name: string;
  description?: string | null;
  permissions: string[];
};

export type PatchRoleBodyDto = {
  code?: string;
  name?: string;
  description?: string | null;
  permissions?: string[];
};