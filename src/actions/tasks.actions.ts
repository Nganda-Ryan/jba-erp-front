"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  getGateTasks,
  getTask,
  getTasks,
  patchTask,
  patchTaskStatus,
  postGateTask,
} from "@/services/projects/tasks.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateTaskBodyDto,
  GateTaskListQueryDto,
  PatchTaskBodyDto,
  PatchTaskStatusBodyDto,
  TaskDto,
  TaskListQueryDto,
  TaskListResponseDto,
} from "@/types/dto/projects/tasks.dto";

export async function findGateTasksAction(
  gateId: string,
  query?: GateTaskListQueryDto,
): Promise<ApiResponse<TaskListResponseDto>> {
  return handleApi(() => getGateTasks(gateId, query));
}

export async function createGateTaskAction(
  gateId: string,
  body: CreateTaskBodyDto,
): Promise<ApiResponse<TaskDto>> {
  return handleApi(() => postGateTask(gateId, body));
}

export async function findTasksAction(
  query?: TaskListQueryDto,
): Promise<ApiResponse<TaskListResponseDto>> {
  return handleApi(() => getTasks(query));
}

export async function findTaskAction(taskId: string): Promise<ApiResponse<TaskDto>> {
  return handleApi(() => getTask(taskId));
}

export async function updateTaskAction(
  taskId: string,
  body: PatchTaskBodyDto,
): Promise<ApiResponse<TaskDto>> {
  return handleApi(() => patchTask(taskId, body));
}

export async function updateTaskStatusAction(
  taskId: string,
  body: PatchTaskStatusBodyDto,
): Promise<ApiResponse<TaskDto>> {
  return handleApi(() => patchTaskStatus(taskId, body));
}