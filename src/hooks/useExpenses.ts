"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  acceptExpenseAction,
  completeExpenseAction,
  createExpenseAction,
  deleteExpenseAction,
  disburseExpenseAction,
  findExpenseAction,
  findExpensesAction,
  submitExpenseAction,
  updateExpenseAction,
} from "@/actions/expenses.actions";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateExpenseBodyDto,
  ExpenseDto,
  ExpenseListQueryDto,
  PatchExpenseBodyDto,
} from "@/types/dto/finance/expenses.dto";

const rootKey = ["expenses"] as const;
const STALE_MS = 30_000;

export function useExpenseList(query: ExpenseListQueryDto, enabled = true) {
  return useQuery({
    queryKey: [...rootKey, "list", query] as const,
    queryFn: () => findExpensesAction(query),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: STALE_MS,
  });
}

export function useExpense(id: string | null, enabled = true) {
  return useQuery({
    queryKey: [...rootKey, "detail", id] as const,
    queryFn: () => findExpenseAction(id!),
    enabled: enabled && Boolean(id),
    staleTime: STALE_MS,
  });
}

function useInvalidateExpenses() {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: [...rootKey] });
  };
}

export function useExpenseCreate() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: (body: CreateExpenseBodyDto) => createExpenseAction(body),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useExpenseUpdate() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: PatchExpenseBodyDto }) =>
      updateExpenseAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useExpenseDelete() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: (id: string) => deleteExpenseAction(id),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

function useExpenseTransition(
  mutationFn: (id: string) => Promise<ApiResponse<ExpenseDto>>,
) {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn,
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useExpenseSubmit() {
  return useExpenseTransition(submitExpenseAction);
}

export function useExpenseDisburse() {
  return useExpenseTransition(disburseExpenseAction);
}

export function useExpenseComplete() {
  return useExpenseTransition(completeExpenseAction);
}

export function useExpenseAccept() {
  return useExpenseTransition(acceptExpenseAction);
}
