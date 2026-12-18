"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  acceptExpense,
  completeExpense,
  deleteExpense,
  disburseExpense,
  getExpense,
  getExpenses,
  patchExpense,
  postExpense,
  submitExpense,
} from "@/services/finance/expenses.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateExpenseBodyDto,
  ExpenseDto,
  ExpenseListQueryDto,
  ExpenseListResponseDto,
  PatchExpenseBodyDto,
} from "@/types/dto/finance/expenses.dto";

export async function findExpensesAction(
  query?: ExpenseListQueryDto,
): Promise<ApiResponse<ExpenseListResponseDto>> {
  return handleApi(() => getExpenses(query));
}

export async function findExpenseAction(id: string): Promise<ApiResponse<ExpenseDto>> {
  return handleApi(() => getExpense(id));
}

export async function createExpenseAction(
  body: CreateExpenseBodyDto,
): Promise<ApiResponse<ExpenseDto>> {
  return handleApi(() => postExpense(body));
}

export async function updateExpenseAction(
  id: string,
  body: PatchExpenseBodyDto,
): Promise<ApiResponse<ExpenseDto>> {
  return handleApi(() => patchExpense(id, body));
}

export async function deleteExpenseAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(() => deleteExpense(id));
}

export async function submitExpenseAction(id: string): Promise<ApiResponse<ExpenseDto>> {
  return handleApi(() => submitExpense(id));
}

export async function disburseExpenseAction(id: string): Promise<ApiResponse<ExpenseDto>> {
  return handleApi(() => disburseExpense(id));
}

export async function completeExpenseAction(id: string): Promise<ApiResponse<ExpenseDto>> {
  return handleApi(() => completeExpense(id));
}

export async function acceptExpenseAction(id: string): Promise<ApiResponse<ExpenseDto>> {
  return handleApi(() => acceptExpense(id));
}
