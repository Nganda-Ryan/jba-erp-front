import type { ProjectGateTypeDto } from "@/types/dto/projects/project-gates.dto";
import type { PaginationMetaDto } from "@/types/dto/users/users.dto";

export const TASK_STATUSES = [
  "BACKLOG",
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
  "IN_TEST",
  "ACCEPTED",
] as const;
export const TASK_ENTITY_TYPES = ["GATE"] as const;

export type TaskStatusDto = (typeof TASK_STATUSES)[number];
export type TaskEntityTypeDto = (typeof TASK_ENTITY_TYPES)[number];

export type TaskDto = {
  id: string;
  entityType: TaskEntityTypeDto;
  entityId: string;
  projectId: string;
  gateType: ProjectGateTypeDto;
  title: string;
  description: string | null;
  assigneeId: string | null;
  assigneeName: string | null;
  status: TaskStatusDto;
  dueDate: string | null;
  isBlocked: boolean;
  blockedReason: string | null;
  blockedSinceAt: string | null;
  reviewRequestedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type GateTaskListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  orderBy?: "createdAt" | "dueDate";
  status?: TaskStatusDto;
  assigneeId?: string;
  isBlocked?: boolean;
};

export type TaskListQueryDto = GateTaskListQueryDto & {
  entityType?: TaskEntityTypeDto;
  entityId?: string;
  projectId?: string;
};

export type TaskListResponseDto = {
  items: TaskDto[];
  meta: PaginationMetaDto;
};

export type CreateTaskBodyDto = {
  title: string;
  description?: string | null;
  assigneeId?: string;
  dueDate?: string;
};

export type PatchTaskBodyDto = {
  title?: string;
  description?: string | null;
  assigneeId?: string | null;
  dueDate?: string | null;
};

export type PatchTaskStatusBodyDto = {
  status: TaskStatusDto;
};