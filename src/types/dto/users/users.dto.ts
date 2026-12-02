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
  /** Présent quand l’API expose la fin d’intégration (ERP-5 / ERP-4). */
  onboardingCompletedAt?: string | null;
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
  /** Présents quand l’API expose la liaison Telegram (ERP-5). */
  telegramLinkedAt?: string | null;
  telegramUsername?: string | null;
  allowedActions?: string[];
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
  leadUserId: string | null;
  pmUserId: string | null;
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
