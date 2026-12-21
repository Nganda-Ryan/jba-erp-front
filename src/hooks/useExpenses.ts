"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  acceptExpenseLineAction,
  createExpenseDocumentAction,
  createExpenseLineAction,
  deleteExpenseDocumentAction,
  deleteExpenseLineAction,
  disburseExpenseDocumentAction,
  findExpenseDocumentAction,
  findExpenseDocumentsAction,
  recallExpenseDocumentAction,
  returnExpenseLineAction,
  settleExpenseDocumentAction,
  submitExpenseDocumentAction,
  submitExpenseSettlementAction,
  updateExpenseDocumentAction,
  updateExpenseLineAction,
} from "@/actions/expenses.actions";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateExpenseBodyDto,
  CreateExpenseDocumentBodyDto,
  ExpenseDocumentDetailDto,
  ExpenseDocumentListQueryDto,
  PatchExpenseBodyDto,
  PatchExpenseDocumentBodyDto,
  ReturnExpenseBodyDto,
} from "@/types/dto/finance/expenses.dto";

const rootKey = ["expenses"] as const;
const STALE_MS = 30_000;

export function useExpenseDocumentList(
  query: ExpenseDocumentListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...rootKey, "list", query] as const,
    queryFn: () => findExpenseDocumentsAction(query),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: STALE_MS,
  });
}

export function useExpenseDocument(id: string | null, enabled = true) {
  return useQuery({
    queryKey: [...rootKey, "detail", id] as const,
    queryFn: () => findExpenseDocumentAction(id!),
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

export function useExpenseDocumentCreate() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: (body: CreateExpenseDocumentBodyDto) =>
      createExpenseDocumentAction(body),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useExpenseDocumentUpdate() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: PatchExpenseDocumentBodyDto;
    }) => updateExpenseDocumentAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useExpenseDocumentDelete() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: (id: string) => deleteExpenseDocumentAction(id),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

function useDocumentTransition(
  mutationFn: (id: string) => Promise<ApiResponse<ExpenseDocumentDetailDto>>,
) {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn,
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useExpenseDocumentSubmit() {
  return useDocumentTransition(submitExpenseDocumentAction);
}

export function useExpenseDocumentRecall() {
  return useDocumentTransition(recallExpenseDocumentAction);
}

export function useExpenseDocumentDisburse() {
  return useDocumentTransition(disburseExpenseDocumentAction);
}

export function useExpenseSettlementSubmit() {
  return useDocumentTransition(submitExpenseSettlementAction);
}

export function useExpenseDocumentSettle() {
  return useDocumentTransition(settleExpenseDocumentAction);
}

export function useExpenseLineCreate() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: ({
      documentId,
      body,
    }: {
      documentId: string;
      body: CreateExpenseBodyDto;
    }) => createExpenseLineAction(documentId, body),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useExpenseLineUpdate() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: PatchExpenseBodyDto }) =>
      updateExpenseLineAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useExpenseLineDelete() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: (id: string) => deleteExpenseLineAction(id),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useExpenseLineAccept() {
  return useDocumentTransition(acceptExpenseLineAction);
}

export function useExpenseLineReturn() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ReturnExpenseBodyDto }) =>
      returnExpenseLineAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}
