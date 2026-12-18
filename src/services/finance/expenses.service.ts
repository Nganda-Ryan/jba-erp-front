import "server-only";

import { apiPrivate } from "@/lib/api/client";
import { compactQueryParams } from "@/lib/api/list-query-params";
import type {
  CreateExpenseBodyDto,
  ExpenseDto,
  ExpenseListQueryDto,
  ExpenseListResponseDto,
  PatchExpenseBodyDto,
} from "@/types/dto/finance/expenses.dto";

export async function getExpenses(
  query?: ExpenseListQueryDto,
): Promise<ExpenseListResponseDto> {
  const { data } = await apiPrivate.get<ExpenseListResponseDto>("api/v1/expenses", {
    params: compactQueryParams({
      page: query?.page,
      limit: query?.limit,
      order: query?.order,
      orderBy: query?.orderBy,
      kind: query?.kind,
      status: query?.status,
      q: query?.q?.trim() || undefined,
    }),
  });
  return data;
}

export async function getExpense(id: string): Promise<ExpenseDto> {
  const { data } = await apiPrivate.get<ExpenseDto>(`api/v1/expenses/${id}`);
  return data;
}

export async function postExpense(body: CreateExpenseBodyDto): Promise<ExpenseDto> {
  const { data } = await apiPrivate.post<ExpenseDto>("api/v1/expenses", body);
  return data;
}

export async function patchExpense(
  id: string,
  body: PatchExpenseBodyDto,
): Promise<ExpenseDto> {
  const { data } = await apiPrivate.patch<ExpenseDto>(`api/v1/expenses/${id}`, body);
  return data;
}

export async function deleteExpense(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(`api/v1/expenses/${id}`);
  return data;
}

export async function submitExpense(id: string): Promise<ExpenseDto> {
  const { data } = await apiPrivate.post<ExpenseDto>(`api/v1/expenses/${id}/submit`);
  return data;
}

export async function disburseExpense(id: string): Promise<ExpenseDto> {
  const { data } = await apiPrivate.post<ExpenseDto>(`api/v1/expenses/${id}/disburse`);
  return data;
}

export async function completeExpense(id: string): Promise<ExpenseDto> {
  const { data } = await apiPrivate.post<ExpenseDto>(`api/v1/expenses/${id}/complete`);
  return data;
}

export async function acceptExpense(id: string): Promise<ExpenseDto> {
  const { data } = await apiPrivate.post<ExpenseDto>(`api/v1/expenses/${id}/accept`);
  return data;
}
