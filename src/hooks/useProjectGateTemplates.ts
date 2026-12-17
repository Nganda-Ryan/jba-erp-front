"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createProjectGateTemplateAction,
  deleteProjectGateTemplateAction,
  findProjectGateTemplatesAction,
  updateProjectGateTemplateAction,
} from "@/actions/project-gate-templates.actions";
import type {
  CreateProjectGateTemplateBodyDto,
  PatchProjectGateTemplateBodyDto,
  ProjectGateTemplateListQueryDto,
} from "@/types/dto/projects/project-gate-templates.dto";

const rootKey = ["project-gate-templates"] as const;
const STALE_MS = 30_000;

export function useProjectGateTemplateList(
  query: ProjectGateTemplateListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...rootKey, "list", query] as const,
    queryFn: () => findProjectGateTemplatesAction(query),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: STALE_MS,
  });
}

export function useProjectGateTemplateCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateProjectGateTemplateBodyDto) =>
      createProjectGateTemplateAction(body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...rootKey] });
      }
    },
  });
}

export function useProjectGateTemplateUpdate(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchProjectGateTemplateBodyDto) =>
      updateProjectGateTemplateAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...rootKey] });
      }
    },
  });
}

export function useProjectGateTemplateDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteProjectGateTemplateAction(id),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...rootKey] });
      }
    },
  });
}
