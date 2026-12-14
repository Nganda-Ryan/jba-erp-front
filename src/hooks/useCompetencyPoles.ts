"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  createCompetencyPoleAction,
  deleteCompetencyPoleAction,
  findAllCompetencyPolesAction,
  findOneCompetencyPoleAction,
  updateCompetencyPoleAction,
} from "@/actions/competency-poles.actions";
import type {
  CompetencyPoleListQueryDto,
  CreateCompetencyPoleBodyDto,
  PatchCompetencyPoleBodyDto,
} from "@/types/dto/organization/competency-poles.dto";

const polesRootKey = ["org", "poles"] as const;
const departmentsRootKey = ["departments"] as const;
const ORG_STALE_MS = 30_000;

export async function invalidatePolesDomain(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [...polesRootKey] }),
    queryClient.invalidateQueries({ queryKey: ["competency-poles"] }),
    queryClient.invalidateQueries({ queryKey: [...departmentsRootKey] }),
    queryClient.invalidateQueries({ queryKey: ["users"] }),
    queryClient.invalidateQueries({ queryKey: ["org-tree"] }),
  ]);
}

export function useCompetencyPoleList(
  query?: CompetencyPoleListQueryDto,
  enabled = true,
) {
  const departmentKey = query?.departmentId ?? "all";
  return useQuery({
    queryKey: [...polesRootKey, "list", departmentKey] as const,
    queryFn: () => findAllCompetencyPolesAction(query),
    enabled,
    staleTime: ORG_STALE_MS,
  });
}

export function useCompetencyPole(id: string, enabled = true) {
  return useQuery({
    queryKey: [...polesRootKey, "detail", id] as const,
    queryFn: () => findOneCompetencyPoleAction(id),
    enabled: enabled && id.length > 0,
    staleTime: ORG_STALE_MS,
  });
}

export function useCompetencyPoleCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCompetencyPoleBodyDto) =>
      createCompetencyPoleAction(body),
    onSuccess: async (res) => {
      if (!res.error) await invalidatePolesDomain(queryClient);
    },
  });
}

export function useCompetencyPoleUpdate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: PatchCompetencyPoleBodyDto;
    }) => updateCompetencyPoleAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) await invalidatePolesDomain(queryClient);
    },
  });
}

export function useCompetencyPoleDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCompetencyPoleAction(id),
    onSuccess: async (res) => {
      if (!res.error) await invalidatePolesDomain(queryClient);
    },
  });
}