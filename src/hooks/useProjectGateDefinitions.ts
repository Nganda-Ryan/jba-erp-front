"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createProjectGateDefinitionAction,
  deleteProjectGateDefinitionAction,
  findProjectGateDefinitionsAction,
  updateProjectGateDefinitionAction,
} from "@/actions/project-gate-definitions.actions";
import type {
  CreateProjectGateDefinitionBodyDto,
  PatchProjectGateDefinitionBodyDto,
  ProjectGateDefinitionListQueryDto,
} from "@/types/dto/projects/project-gate-definitions.dto";

const rootKey = ["project-gate-definitions"] as const;
const STALE_MS = 30_000;

export function useProjectGateDefinitionList(
  query: ProjectGateDefinitionListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...rootKey, "list", query] as const,
    queryFn: () => findProjectGateDefinitionsAction(query),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: STALE_MS,
  });
}

export function useProjectGateDefinitionCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateProjectGateDefinitionBodyDto) =>
      createProjectGateDefinitionAction(body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...rootKey] });
      }
    },
  });
}

export function useProjectGateDefinitionUpdate(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchProjectGateDefinitionBodyDto) =>
      updateProjectGateDefinitionAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...rootKey] });
        await queryClient.invalidateQueries({ queryKey: ["project-gate-templates"] });
      }
    },
  });
}

export function useProjectGateDefinitionDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteProjectGateDefinitionAction(id),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...rootKey] });
      }
    },
  });
}
