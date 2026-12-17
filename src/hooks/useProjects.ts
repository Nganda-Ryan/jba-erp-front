"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  changeProjectPhaseAction,
  createProjectAction,
  deleteProjectAction,
  findProjectAction,
  findProjectMembersAction,
  findProjectPhaseRequirementsAction,
  findProjectsAction,
  updateProjectAction,
  removeProjectMemberAction,
  upsertProjectMemberAction,
  validateProjectGateAction,
} from "@/actions/projects.actions";
import type {
  ProjectPhaseChangeBodyDto,
  ProjectPhaseRequirementsDto,
} from "@/types/dto/projects/project-gates.dto";
import type {
  CreateProjectBodyDto,
  PatchProjectBodyDto,
  ProjectListQueryDto,
  PutProjectMemberBodyDto,
} from "@/types/dto/projects/projects.dto";

const projectsRootKey = ["projects"] as const;
const STALE_MS = 30_000;

export function useProjectList(query: ProjectListQueryDto, enabled = true) {
  return useQuery({
    queryKey: [...projectsRootKey, "list", query] as const,
    queryFn: () => findProjectsAction(query),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: STALE_MS,
  });
}

export function useProject(projectId: string, enabled = true) {
  return useQuery({
    queryKey: [...projectsRootKey, "detail", projectId] as const,
    queryFn: () => findProjectAction(projectId),
    enabled: enabled && projectId.length > 0,
    staleTime: STALE_MS,
  });
}

export function useProjectMembers(projectId: string, enabled = true) {
  return useQuery({
    queryKey: [...projectsRootKey, "members", projectId] as const,
    queryFn: () => findProjectMembersAction(projectId),
    enabled: enabled && projectId.length > 0,
    staleTime: STALE_MS,
  });
}

export function useProjectCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateProjectBodyDto) => createProjectAction(body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...projectsRootKey] });
      }
    },
  });
}

export function useProjectUpdate(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchProjectBodyDto) => updateProjectAction(projectId, body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...projectsRootKey] });
      }
    },
  });
}

export function useProjectDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteProjectAction(id),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...projectsRootKey] });
      }
    },
  });
}

export function useProjectMemberUpsert(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      body,
    }: {
      userId: string;
      body: PutProjectMemberBodyDto;
    }) => upsertProjectMemberAction(projectId, userId, body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({
          queryKey: [...projectsRootKey, "members", projectId],
        });
      }
    },
  });
}

export function useProjectMemberRemove(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => removeProjectMemberAction(projectId, userId),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({
          queryKey: [...projectsRootKey, "members", projectId],
        });
      }
    },
  });
}

export function useProjectPhaseRequirements(
  projectId: string,
  targetPhase: string | null,
  enabled = true,
) {
  return useQuery({
    queryKey: [...projectsRootKey, "phase-requirements", projectId, targetPhase] as const,
    queryFn: () =>
      findProjectPhaseRequirementsAction(
        projectId,
        targetPhase as ProjectPhaseRequirementsDto["targetPhase"],
      ),
    enabled: enabled && projectId.length > 0 && targetPhase != null,
    staleTime: STALE_MS,
  });
}

export function useProjectPhaseChange(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ProjectPhaseChangeBodyDto) =>
      changeProjectPhaseAction(projectId, body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...projectsRootKey] });
      }
    },
  });
}

export function useProjectGateValidate(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (gateType: string) =>
      validateProjectGateAction(projectId, gateType),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...projectsRootKey] });
      }
    },
  });
}