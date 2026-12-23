/** Contrats alignés sur `@jba/shared-contracts` (core-api). */

export type RoleAssignmentSummaryDto = {
  assignmentId?: string;
  roleCode: string;
  scopeType: "GLOBAL" | "DEPARTMENT" | "POLE" | "PROJECT";
  scopeId: string | null;
  isDelegate: boolean;
  directionCode?: string | null;
};

export type OrgProfileDto = {
  poleId: string | null;
  poleName: string | null;
  departmentName?: string | null;
  scheduleProfileId: string | null;
  scheduleName?: string | null;
  remoteSuspendedUntil: string | null;
  /** Présent quand l’API expose la fin d’intégration (ERP-5 / ERP-4). */
  onboardingCompletedAt?: string | null;
};

export type UserListPoleOptionDto = {
  id: string;
  name: string;
};

export type UserResponseDto = {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  gender: "F" | "M" | null;
  timezone: string | null;
  isActive: boolean;
  hasActivatedBefore: boolean;
  createdAt?: string | null;
  isProjectManager: boolean;
  isPoleLead: boolean;
  roles: string[];
  roleAssignments: RoleAssignmentSummaryDto[];
  org: OrgProfileDto;
  telegramLinkedAt?: string | null;
  telegramUsername?: string | null;
  allowedActions?: string[];
};

export type PatchUserAccountBodyDto = {
  firstName: string;
  lastName: string;
  gender: "F" | "M" | null;
  timezone: string;
};

export type MeResponseDto = UserResponseDto;

export type TelegramLinkTokenDto = {
  token: string;
  expiresAt: string;
};

export type TelegramLinkStatusDto = {
  linked: boolean;
  telegramLinkedAt: string | null;
  telegramUsername: string | null;
};

export type OrgMemberProfileDto = {
  userId: string;
  poleId: string | null;
  scheduleProfileId: string;
  remoteSuspendedUntil: string | null;
  onboardingCompletedAt: string | null;
};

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
  orderBy?: "email" | "fullName" | "createdAt";
  isActive?: boolean;
  poleId?: string;
  q?: string;
};

export type UserListResponseDto = {
  items: UserResponseDto[];
  meta: PaginationMetaDto;
  poles: UserListPoleOptionDto[];
};

export type CreateUserBodyDto = {
  email: string;
  firstName: string;
  lastName: string;
  gender?: "F" | "M" | null;
  timezone?: string | null;
  roleCodes: string[];
  poleId: string | null;
  scheduleProfileId: string;
};

export type PatchUserBodyDto = {
  email?: string;
  firstName?: string;
  lastName?: string;
  gender?: "F" | "M" | null;
  timezone?: string | null;
  poleId?: string | null;
};

export type PatchUserStatusBodyDto = {
  isActive: boolean;
};
