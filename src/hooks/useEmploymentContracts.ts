"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  activateEmploymentContractAction,
  createEmploymentContractAction,
  deleteEmploymentContractAction,
  listEmploymentContractsAction,
  patchEmploymentContractAction,
  reactivateEmploymentContractAction,
  suspendEmploymentContractAction,
  terminateEmploymentContractAction,
} from "@/actions/employment-contracts.actions";
import type {
  CreateEmploymentContractBodyDto,
  PatchEmploymentContractBodyDto,
  TerminateEmploymentContractBodyDto,
} from "@/types/dto/hr/employment-contracts.dto";

function contractsKey(userId: string) {
  return ["hr", "employment-contracts", userId] as const;
}

function invalidateContracts(queryClient: ReturnType<typeof useQueryClient>, userId: string) {
  void queryClient.invalidateQueries({ queryKey: contractsKey(userId) });
}

export function useEmploymentContractList(userId: string, enabled = true) {
  return useQuery({
    queryKey: contractsKey(userId),
    queryFn: () => listEmploymentContractsAction(userId),
    enabled: enabled && userId.length > 0,
    staleTime: 30_000,
  });
}

export function useEmploymentContractCreate(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateEmploymentContractBodyDto) =>
      createEmploymentContractAction(userId, body),
    onSuccess: (res) => {
      if (!res.error) invalidateContracts(queryClient, userId);
    },
  });
}

export function useEmploymentContractPatch(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; body: PatchEmploymentContractBodyDto }) =>
      patchEmploymentContractAction(userId, input.id, input.body),
    onSuccess: (res) => {
      if (!res.error) invalidateContracts(queryClient, userId);
    },
  });
}

export function useEmploymentContractActivate(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => activateEmploymentContractAction(userId, id),
    onSuccess: (res) => {
      if (!res.error) invalidateContracts(queryClient, userId);
    },
  });
}

export function useEmploymentContractSuspend(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => suspendEmploymentContractAction(userId, id),
    onSuccess: (res) => {
      if (!res.error) invalidateContracts(queryClient, userId);
    },
  });
}

export function useEmploymentContractReactivate(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reactivateEmploymentContractAction(userId, id),
    onSuccess: (res) => {
      if (!res.error) invalidateContracts(queryClient, userId);
    },
  });
}

export function useEmploymentContractTerminate(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; body: TerminateEmploymentContractBodyDto }) =>
      terminateEmploymentContractAction(userId, input.id, input.body),
    onSuccess: (res) => {
      if (!res.error) invalidateContracts(queryClient, userId);
    },
  });
}

export function useEmploymentContractDelete(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteEmploymentContractAction(userId, id),
    onSuccess: (res) => {
      if (!res.error) invalidateContracts(queryClient, userId);
    },
  });
}
