/** Contrats alignés sur `@jba/shared-contracts` (core-api). */

export type RoleAssignmentSummaryDto = {
  roleCode: string;
  scopeType: "GLOBAL" | "DEPARTMENT" | "POLE" | "PROJECT";
  scopeId: string | null;
  isDelegate: boolean;
  directionCode?: string | null;
};

export type OrgProfileDto = {
  poleId: string | null;
  leadUserId: string | null;
  pmUserId: string | null;
  scheduleProfileId: string | null;
  remoteSuspendedUntil: string | null;
};

export type UserResponseDto = {
  userId: string;
  email: string;
  fullName: string;
  timezone: string | null;
  isActive: boolean;
  roles: string[];
  roleAssignments: RoleAssignmentSummaryDto[];
  org: OrgProfileDto;
  allowedActions?: string[];
};

export type PatchUserAccountBodyDto = {
  fullName: string;
  timezone: string;
};

export type MeResponseDto = UserResponseDto;

export type PaginationMetaDto = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type UserListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  orderBy?: "email" | "fullName";
  isActive?: boolean;
  poleId?: string;
  q?: string;
};

export type UserListResponseDto = {
  items: UserResponseDto[];
  meta: PaginationMetaDto;
};

export type CreateUserBodyDto = {
  email: string;
  fullName: string;
  timezone?: string | null;
  roleCodes: string[];
  poleId?: string | null;
  leadUserId?: string | null;
  pmUserId?: string | null;
};

export type PatchUserBodyDto = {
  email?: string;
  fullName?: string;
  timezone?: string | null;
  poleId?: string | null;
  leadUserId?: string | null;
  pmUserId?: string | null;
};

export type PatchUserStatusBodyDto = {
  isActive: boolean;
};
