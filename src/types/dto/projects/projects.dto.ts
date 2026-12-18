import type { PaginationMetaDto } from "@/types/dto/users/users.dto";

export const PROJECT_TYPES = ["STAFFING", "FIXED_PRICE", "INTERNAL_SAAS"] as const;
export const PROJECT_HEALTH_STATUSES = ["GREEN", "ORANGE", "RED"] as const;
export const PROJECT_PHASES = [
  "HANDOVER",
  "FRAMING",
  "DESIGN",
  "SPRINTS",
  "ACCEPTANCE",
  "PRODUCTION",
] as const;

export type ProjectPhaseDto = (typeof PROJECT_PHASES)[number];

export type ProjectTypeDto = (typeof PROJECT_TYPES)[number];
export type ProjectHealthStatusDto = (typeof PROJECT_HEALTH_STATUSES)[number];

export type ProjectDto = {
  id: string;
  name: string;
  type: ProjectTypeDto;
  contractId: string | null;
  clientId: string | null;
  clientName: string | null;
  pmUserId: string;
  pmName: string | null;
  soldDays: number | null;
  consumedDays: number;
  healthStatus: ProjectHealthStatusDto;
  phase: string | null;
  gateTemplateId: string | null;
  redSinceAt: string | null;
  budgetAlertAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProjectListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  orderBy?: "createdAt" | "name";
  q?: string;
  type?: ProjectTypeDto;
  healthStatus?: ProjectHealthStatusDto;
  pmUserId?: string;
  clientId?: string;
  mine?: boolean;
};

export type ProjectListResponseDto = {
  items: ProjectDto[];
  meta: PaginationMetaDto;
};

export type CreateProjectBodyDto = {
  name: string;
  type: ProjectTypeDto;
  clientId?: string;
  contractId?: string;
  pmUserId: string;
  gateTemplateId: string;
  soldDays?: number;
};

export type PatchProjectBodyDto = {
  name?: string;
  clientId?: string | null;
  contractId?: string | null;
  pmUserId?: string;
  soldDays?: number | null;
};

export const PROJECT_MEMBER_STATUSES = ["ACTIVE", "REMOVED"] as const;

export type ProjectMemberStatusDto = (typeof PROJECT_MEMBER_STATUSES)[number];

export type PutProjectMemberBodyDto = {
  projectRole?: ProjectMemberRoleDto;
  status?: ProjectMemberStatusDto;
};

export const PROJECT_MEMBER_ROLES = [
  "PROJECT_MANAGER",
  "STAFFING_LEAD",
  "DEV",
  "STAFFING_CONSULTANT",
  "PMO_ASSISTANT",
] as const;

export type ProjectMemberRoleDto = (typeof PROJECT_MEMBER_ROLES)[number];

export type ProjectMemberDto = {
  projectId: string;
  userId: string;
  fullName: string | null;
  email: string;
  projectRole: ProjectMemberRoleDto;
  isProjectManager: boolean;
  status: ProjectMemberStatusDto;
  createdAt: string;
  updatedAt: string;
};