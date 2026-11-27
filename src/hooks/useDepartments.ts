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
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateDepartmentBodyDto,
  PatchDepartmentBodyDto,
} from "@/types/dto/organization/departments.dto";

export class ActionError extends Error {
  readonly code: string | null;
  readonly details: unknown;

  constructor(result: {
    code: string | null;
    detail: string | null;
    details?: unknown;
  }) {
    super(result.detail ?? "La requête a échoué.");
    this.name = "ActionError";
    this.code = result.code;
    this.details = result.details ?? null;
  }
}

export function isActionError(error: unknown): error is ActionError {
  return error instanceof ActionError;
}

function unwrapAction<T>(result: ApiResponse<T>): T {
  if (result.error || result.data === null) {
    throw new ActionError(result);
  }
  return result.data;
}

const departmentsRootKey = ["departments"] as const;

function invalidateDepartments(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: [...departmentsRootKey] });
  void queryClient.invalidateQueries({ queryKey: ["competency-poles"] });
}

export function useDepartmentList(enabled = true) {
  return useQuery({
    queryKey: [...departmentsRootKey, "list"] as const,
    queryFn: async () => unwrapAction(await findAllDepartmentsAction()),
    enabled,
  });
}

export function useDepartment(id: string) {
  return useQuery({
    queryKey: [...departmentsRootKey, "detail", id] as const,
    queryFn: async () => unwrapAction(await findOneDepartmentAction(id)),
    enabled: id.length > 0,
  });
}

export function useCompetencyPoles(departmentId: string) {
  return useQuery({
    queryKey: ["competency-poles", "list", { departmentId }] as const,
    queryFn: async () =>
      unwrapAction(await findAllCompetencyPolesAction({ departmentId })),
    enabled: departmentId.length > 0,
  });
}

export function useDepartmentCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateDepartmentBodyDto) =>
      unwrapAction(await createDepartmentAction(body)),
    onSuccess: () => invalidateDepartments(queryClient),
  });
}

export function useDepartmentUpdate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; body: PatchDepartmentBodyDto }) =>
      unwrapAction(await updateDepartmentAction(input.id, input.body)),
    onSuccess: () => invalidateDepartments(queryClient),
  });
}

export function useDepartmentDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrapAction(await deleteDepartmentAction(id)),
    onSuccess: () => invalidateDepartments(queryClient),
  });
}
