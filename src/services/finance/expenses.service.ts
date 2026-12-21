import "server-only";

import { apiPrivate } from "@/lib/api/client";
import { compactQueryParams } from "@/lib/api/list-query-params";
import type {
  CreateExpenseBodyDto,
  CreateExpenseDocumentBodyDto,
  ExpenseDocumentDetailDto,
  ExpenseDocumentListQueryDto,
  ExpenseDocumentListResponseDto,
  ExpenseDto,
  PatchExpenseBodyDto,
  PatchExpenseDocumentBodyDto,
  ReturnExpenseBodyDto,
} from "@/types/dto/finance/expenses.dto";

export async function getExpenseDocuments(
  query?: ExpenseDocumentListQueryDto,
): Promise<ExpenseDocumentListResponseDto> {
  const { data } = await apiPrivate.get<ExpenseDocumentListResponseDto>(
    "api/v1/expense-documents",
    {
      params: compactQueryParams({
        page: query?.page,
        limit: query?.limit,
        order: query?.order,
        orderBy: query?.orderBy,
        kind: query?.kind,
        status: query?.status,
        q: query?.q?.trim() || undefined,
      }),
    },
  );
  return data;
}

export async function getExpenseDocument(
  id: string,
): Promise<ExpenseDocumentDetailDto> {
  const { data } = await apiPrivate.get<ExpenseDocumentDetailDto>(
    `api/v1/expense-documents/${id}`,
  );
  return data;
}

export async function postExpenseDocument(
  body: CreateExpenseDocumentBodyDto,
): Promise<ExpenseDocumentDetailDto> {
  const { data } = await apiPrivate.post<ExpenseDocumentDetailDto>(
    "api/v1/expense-documents",
    body,
  );
  return data;
}

export async function patchExpenseDocument(
  id: string,
  body: PatchExpenseDocumentBodyDto,
): Promise<ExpenseDocumentDetailDto> {
  const { data } = await apiPrivate.patch<ExpenseDocumentDetailDto>(
    `api/v1/expense-documents/${id}`,
    body,
  );
  return data;
}

export async function deleteExpenseDocument(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(
    `api/v1/expense-documents/${id}`,
  );
  return data;
}

export async function submitExpenseDocument(
  id: string,
): Promise<ExpenseDocumentDetailDto> {
  const { data } = await apiPrivate.post<ExpenseDocumentDetailDto>(
    `api/v1/expense-documents/${id}/submit`,
  );
  return data;
}

export async function recallExpenseDocument(
  id: string,
): Promise<ExpenseDocumentDetailDto> {
  const { data } = await apiPrivate.post<ExpenseDocumentDetailDto>(
    `api/v1/expense-documents/${id}/recall`,
  );
  return data;
}

export async function disburseExpenseDocument(
  id: string,
): Promise<ExpenseDocumentDetailDto> {
  const { data } = await apiPrivate.post<ExpenseDocumentDetailDto>(
    `api/v1/expense-documents/${id}/disburse`,
  );
  return data;
}

export async function submitExpenseSettlement(
  id: string,
): Promise<ExpenseDocumentDetailDto> {
  const { data } = await apiPrivate.post<ExpenseDocumentDetailDto>(
    `api/v1/expense-documents/${id}/submit-settlement`,
  );
  return data;
}

export async function settleExpenseDocument(
  id: string,
): Promise<ExpenseDocumentDetailDto> {
  const { data } = await apiPrivate.post<ExpenseDocumentDetailDto>(
    `api/v1/expense-documents/${id}/settle`,
  );
  return data;
}

export async function postExpenseLine(
  documentId: string,
  body: CreateExpenseBodyDto,
): Promise<ExpenseDto> {
  const { data } = await apiPrivate.post<ExpenseDto>(
    `api/v1/expense-documents/${documentId}/expenses`,
    body,
  );
  return data;
}

export async function patchExpenseLine(
  id: string,
  body: PatchExpenseBodyDto,
): Promise<ExpenseDto> {
  const { data } = await apiPrivate.patch<ExpenseDto>(
    `api/v1/expenses/${id}`,
    body,
  );
  return data;
}

export async function deleteExpenseLine(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(
    `api/v1/expenses/${id}`,
  );
  return data;
}

export async function acceptExpenseLine(
  id: string,
): Promise<ExpenseDocumentDetailDto> {
  const { data } = await apiPrivate.post<ExpenseDocumentDetailDto>(
    `api/v1/expenses/${id}/accept`,
  );
  return data;
}

export async function returnExpenseLine(
  id: string,
  body: ReturnExpenseBodyDto,
): Promise<ExpenseDocumentDetailDto> {
  const { data } = await apiPrivate.post<ExpenseDocumentDetailDto>(
    `api/v1/expenses/${id}/return`,
    body,
  );
  return data;
}
