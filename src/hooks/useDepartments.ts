"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  createDepartmentAction,
  deleteDepartmentAction,
  findAllCompetencyPolesAction,
  findAllDepartmentsAction,
  findOneDepartmentAction,
  updateDepartmentAction,
} from "@/actions/departments.actions";
import type {
  CreateDepartmentBodyDto,
  PatchDepartmentBodyDto,
} from "@/types/dto/organization/departments.dto";

const departmentsRootKey = ["departments"] as const;
const ORG_STALE_MS = 30_000;

async function invalidateDepartments(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [...departmentsRootKey] }),
    queryClient.invalidateQueries({ queryKey: ["competency-poles"] }),
  ]);
}

export function useDepartmentList(enabled = true) {
  return useQuery({
    queryKey: [...departmentsRootKey, "list"] as const,
    queryFn: () => findAllDepartmentsAction(),
    enabled,
    staleTime: ORG_STALE_MS,
  });
}

export function useDepartment(id: string) {
  return useQuery({
    queryKey: [...departmentsRootKey, "detail", id] as const,
    queryFn: () => findOneDepartmentAction(id),
    enabled: id.length > 0,
    staleTime: ORG_STALE_MS,
  });
}

export function useCompetencyPoles(departmentId: string) {
  return useQuery({
    queryKey: ["competency-poles", "list", { departmentId }] as const,
    queryFn: () => findAllCompetencyPolesAction({ departmentId }),
    enabled: departmentId.length > 0,
    staleTime: ORG_STALE_MS,
  });
}

export function useCompetencyPoleList(enabled = true) {
  return useQuery({
    queryKey: ["competency-poles", "list"] as const,
    queryFn: () => findAllCompetencyPolesAction(),
    enabled,
    staleTime: ORG_STALE_MS,
  });
}

export function useDepartmentCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateDepartmentBodyDto) => createDepartmentAction(body),
    onSuccess: async (res) => {
      if (!res.error) await invalidateDepartments(queryClient);
    },
  });
}

export function useDepartmentUpdate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: PatchDepartmentBodyDto }) =>
      updateDepartmentAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) await invalidateDepartments(queryClient);
    },
  });
}

export function useDepartmentDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDepartmentAction(id),
    onSuccess: async (res) => {
      if (!res.error) await invalidateDepartments(queryClient);
    },
  });
}
