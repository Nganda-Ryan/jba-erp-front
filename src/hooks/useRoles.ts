"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createRoleAction,
  findAllRolesAction,
  findOneRoleAction,
  removeRoleAction,
  updateRoleAction,
} from "@/actions/roles.actions";
import type {
  CreateRoleBodyDto,
  PatchRoleBodyDto,
} from "@/types/dto/roles/roles.dto";

const rolesRootKey = ["roles"] as const;
const CATALOG_STALE_MS = 30_000;

export function useRoleList(enabled = true) {
  return useQuery({
    queryKey: [...rolesRootKey, "list"] as const,
    queryFn: () => findAllRolesAction(),
    enabled,
    staleTime: CATALOG_STALE_MS,
  });
}

export function useRole(id: string) {
  return useQuery({
    queryKey: [...rolesRootKey, "detail", id] as const,
    queryFn: () => findOneRoleAction(id),
    enabled: id.length > 0,
    staleTime: CATALOG_STALE_MS,
  });
}

export function useRoleCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateRoleBodyDto) => createRoleAction(body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...rolesRootKey] });
      }
    },
  });
}

export function useRoleUpdate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: PatchRoleBodyDto }) =>
      updateRoleAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...rolesRootKey] });
      }
    },
  });
}

export function useRoleDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => removeRoleAction(id),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...rolesRootKey] });
      }
    },
  });
}