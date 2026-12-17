"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createRoleDelegationAction,
  listRoleDelegationsAction,
} from "@/actions/role-delegations.actions";
import type {
  CreateRoleDelegationBodyDto,
  RoleDelegationListQueryDto,
} from "@/types/dto/roles/role-delegations.dto";

const rootKey = ["role-delegations"] as const;

export function useRoleDelegationList(query: RoleDelegationListQueryDto, enabled = true) {
  return useQuery({
    queryKey: [...rootKey, "list", query] as const,
    queryFn: () => listRoleDelegationsAction(query),
    enabled,
    staleTime: 15_000,
  });
}

export function useRoleDelegationCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateRoleDelegationBodyDto) => createRoleDelegationAction(body),
    onSuccess: async (res) => {
      if (res.error) return;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: rootKey }),
        queryClient.invalidateQueries({ queryKey: ["users"] }),
        queryClient.invalidateQueries({ queryKey: ["role-assignments"] }),
        queryClient.invalidateQueries({ queryKey: ["org-tree"] }),
      ]);
    },
  });
}
