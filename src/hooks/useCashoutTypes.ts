"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createCashoutTypeAction,
  deleteCashoutTypeAction,
  findActiveCashoutTypesAction,
  findCashoutTypesAction,
  updateCashoutTypeAction,
} from "@/actions/cashout-types.actions";
import type {
  CashoutTypeListQueryDto,
  CreateCashoutTypeBodyDto,
  PatchCashoutTypeBodyDto,
} from "@/types/dto/finance/cashout-types.dto";

const rootKey = ["cashout-types"] as const;
const STALE_MS = 30_000;

export function useCashoutTypeList(
  query: CashoutTypeListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...rootKey, "list", query] as const,
    queryFn: () => findCashoutTypesAction(query),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: STALE_MS,
  });
}

export function useActiveCashoutTypes(enabled = true) {
  return useQuery({
    queryKey: [...rootKey, "active"] as const,
    queryFn: () => findActiveCashoutTypesAction(),
    enabled,
    staleTime: STALE_MS,
  });
}

export function useCashoutTypeCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCashoutTypeBodyDto) => createCashoutTypeAction(body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...rootKey] });
      }
    },
  });
}

export function useCashoutTypeUpdate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: PatchCashoutTypeBodyDto }) =>
      updateCashoutTypeAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...rootKey] });
      }
    },
  });
}

export function useCashoutTypeDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCashoutTypeAction(id),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...rootKey] });
      }
    },
  });
}
