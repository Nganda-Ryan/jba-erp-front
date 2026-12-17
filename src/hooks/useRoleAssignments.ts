"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createUserRoleAssignmentAction,
  listUserRoleAssignmentsAction,
  removeRoleAssignmentAction,
  updateRoleAssignmentAction,
} from "@/actions/role-assignments.actions";
import { invalidateAuthSession } from "@/hooks/useUsers";
import type {
  CreateRoleAssignmentBodyDto,
  PatchRoleAssignmentBodyDto,
  RoleAssignmentListQueryDto,
} from "@/types/dto/roles/role-assignments.dto";

const STALE_MS = 30_000;

function assignmentsKey(userId: string, query?: RoleAssignmentListQueryDto) {
  return ["role-assignments", userId, query ?? {}] as const;
}

export function useUserRoleAssignments(
  userId: string,
  query?: RoleAssignmentListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: assignmentsKey(userId, query),
    queryFn: () => listUserRoleAssignmentsAction(userId, query),
    enabled: enabled && userId.length > 0,
    staleTime: STALE_MS,
  });
}

export function useRoleAssignmentCreate(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateRoleAssignmentBodyDto) =>
      createUserRoleAssignmentAction(userId, body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: ["role-assignments", userId] });
        await queryClient.invalidateQueries({ queryKey: ["users"] });
        await queryClient.invalidateQueries({ queryKey: ["org-tree"] });
        await invalidateAuthSession(queryClient);
      }
    },
  });
}

export function useRoleAssignmentUpdate(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: PatchRoleAssignmentBodyDto }) =>
      updateRoleAssignmentAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: ["role-assignments", userId] });
        await queryClient.invalidateQueries({ queryKey: ["users"] });
        await queryClient.invalidateQueries({ queryKey: ["org-tree"] });
        await invalidateAuthSession(queryClient);
      }
    },
  });
}

export function useRoleAssignmentDelete(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => removeRoleAssignmentAction(id),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: ["role-assignments", userId] });
        await queryClient.invalidateQueries({ queryKey: ["users"] });
        await queryClient.invalidateQueries({ queryKey: ["org-tree"] });
        await invalidateAuthSession(queryClient);
      }
    },
  });
}