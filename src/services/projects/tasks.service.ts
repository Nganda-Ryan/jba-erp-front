import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CreateTaskBodyDto,
  GateTaskListQueryDto,
  PatchTaskBodyDto,
  PatchTaskStatusBodyDto,
  TaskDto,
  TaskListQueryDto,
  TaskListResponseDto,
} from "@/types/dto/projects/tasks.dto";

function taskListParams(query?: GateTaskListQueryDto) {
  return {
    page: query?.page,
    limit: query?.limit,
    order: query?.order,
    orderBy: query?.orderBy,
    status: query?.status,
    assigneeId: query?.assigneeId,
    isBlocked:
      query?.isBlocked === undefined ? undefined : query.isBlocked ? "true" : "false",
  };
}

export async function getGateTasks(
  gateId: string,
  query?: GateTaskListQueryDto,
): Promise<TaskListResponseDto> {
  const { data } = await apiPrivate.get<TaskListResponseDto>(
    `api/v1/project-gates/${gateId}/tasks`,
    { params: taskListParams(query) },
  );
  return data;
}

export async function postGateTask(
  gateId: string,
  body: CreateTaskBodyDto,
): Promise<TaskDto> {
  const { data } = await apiPrivate.post<TaskDto>(
    `api/v1/project-gates/${gateId}/tasks`,
    body,
  );
  return data;
}

export async function getTasks(query?: TaskListQueryDto): Promise<TaskListResponseDto> {
  const { data } = await apiPrivate.get<TaskListResponseDto>("api/v1/tasks", {
    params: {
      ...taskListParams(query),
      entityType: query?.entityType,
      entityId: query?.entityId,
      projectId: query?.projectId,
    },
  });
  return data;
}

export async function getTask(taskId: string): Promise<TaskDto> {
  const { data } = await apiPrivate.get<TaskDto>(`api/v1/tasks/${taskId}`);
  return data;
}

export async function patchTask(taskId: string, body: PatchTaskBodyDto): Promise<TaskDto> {
  const { data } = await apiPrivate.patch<TaskDto>(`api/v1/tasks/${taskId}`, body);
  return data;
}

export async function patchTaskStatus(
  taskId: string,
  body: PatchTaskStatusBodyDto,
): Promise<TaskDto> {
  const { data } = await apiPrivate.patch<TaskDto>(`api/v1/tasks/${taskId}/status`, body);
  return data;
}