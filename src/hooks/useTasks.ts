"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createGateTaskAction,
  findGateTasksAction,
  findTaskAction,
  findTasksAction,
  updateTaskAction,
  updateTaskStatusAction,
} from "@/actions/tasks.actions";
import type {
  CreateTaskBodyDto,
  GateTaskListQueryDto,
  PatchTaskBodyDto,
  PatchTaskStatusBodyDto,
  TaskListQueryDto,
} from "@/types/dto/projects/tasks.dto";

const tasksRootKey = ["tasks"] as const;
const STALE_MS = 30_000;

export function gateTasksQueryKey(gateId: string, query: GateTaskListQueryDto) {
  return [...tasksRootKey, "gate", gateId, query] as const;
}

export function useGateTasks(gateId: string, query: GateTaskListQueryDto, enabled = true) {
  return useQuery({
    queryKey: gateTasksQueryKey(gateId, query),
    queryFn: () => findGateTasksAction(gateId, query),
    placeholderData: keepPreviousData,
    enabled: enabled && gateId.length > 0,
    staleTime: STALE_MS,
  });
}

export function useGateTaskCreate(gateId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateTaskBodyDto) => createGateTaskAction(gateId, body),
    onSuccess: async (res) => {
      if (!res.error && res.data) {
        await queryClient.invalidateQueries({ queryKey: tasksRootKey });
        await queryClient.invalidateQueries({
          queryKey: [...tasksRootKey, "gate", gateId],
        });
      }
    },
  });
}

export function useTaskList(query: TaskListQueryDto, enabled = true) {
  return useQuery({
    queryKey: [...tasksRootKey, "list", query] as const,
    queryFn: () => findTasksAction(query),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: STALE_MS,
  });
}

export function useTask(taskId: string | null, enabled = true) {
  return useQuery({
    queryKey: [...tasksRootKey, "detail", taskId] as const,
    queryFn: () => findTaskAction(taskId!),
    enabled: enabled && taskId != null && taskId.length > 0,
    staleTime: STALE_MS,
  });
}

export function useTaskUpdate(taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchTaskBodyDto) => updateTaskAction(taskId, body),
    onSuccess: async (res) => {
      if (!res.error && res.data) {
        await queryClient.invalidateQueries({ queryKey: tasksRootKey });
        await queryClient.invalidateQueries({
          queryKey: [...tasksRootKey, "gate", res.data.entityId],
        });
      }
    },
  });
}

export function useTaskStatusUpdate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, ...body }: PatchTaskStatusBodyDto & { taskId: string }) =>
      updateTaskStatusAction(taskId, body),
    onSuccess: async (res) => {
      if (!res.error && res.data) {
        await queryClient.invalidateQueries({ queryKey: tasksRootKey });
        await queryClient.invalidateQueries({
          queryKey: [...tasksRootKey, "gate", res.data.entityId],
        });
      }
    },
  });
}
