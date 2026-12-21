"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import {
  acceptExpenseLine,
  deleteExpenseDocument,
  deleteExpenseLine,
  disburseExpenseDocument,
  getExpenseDocument,
  getExpenseDocuments,
  patchExpenseDocument,
  patchExpenseLine,
  postExpenseDocument,
  postExpenseLine,
  recallExpenseDocument,
  returnExpenseLine,
  settleExpenseDocument,
  submitExpenseDocument,
  submitExpenseSettlement,
} from "@/services/finance/expenses.service";
import type { ApiResponse } from "@/types/api-response";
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

export async function findExpenseDocumentsAction(
  query?: ExpenseDocumentListQueryDto,
): Promise<ApiResponse<ExpenseDocumentListResponseDto>> {
  return handleApi(() => getExpenseDocuments(query));
}

export async function findExpenseDocumentAction(
  id: string,
): Promise<ApiResponse<ExpenseDocumentDetailDto>> {
  return handleApi(() => getExpenseDocument(id));
}

export async function createExpenseDocumentAction(
  body: CreateExpenseDocumentBodyDto,
): Promise<ApiResponse<ExpenseDocumentDetailDto>> {
  return handleApi(() => postExpenseDocument(body));
}

export async function updateExpenseDocumentAction(
  id: string,
  body: PatchExpenseDocumentBodyDto,
): Promise<ApiResponse<ExpenseDocumentDetailDto>> {
  return handleApi(() => patchExpenseDocument(id, body));
}

export async function deleteExpenseDocumentAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(() => deleteExpenseDocument(id));
}

export async function submitExpenseDocumentAction(
  id: string,
): Promise<ApiResponse<ExpenseDocumentDetailDto>> {
  return handleApi(() => submitExpenseDocument(id));
}

export async function recallExpenseDocumentAction(
  id: string,
): Promise<ApiResponse<ExpenseDocumentDetailDto>> {
  return handleApi(() => recallExpenseDocument(id));
}

export async function disburseExpenseDocumentAction(
  id: string,
): Promise<ApiResponse<ExpenseDocumentDetailDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.financeWrite);
    return disburseExpenseDocument(id);
  });
}

export async function submitExpenseSettlementAction(
  id: string,
): Promise<ApiResponse<ExpenseDocumentDetailDto>> {
  return handleApi(() => submitExpenseSettlement(id));
}

export async function settleExpenseDocumentAction(
  id: string,
): Promise<ApiResponse<ExpenseDocumentDetailDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.financeWrite);
    return settleExpenseDocument(id);
  });
}

export async function createExpenseLineAction(
  documentId: string,
  body: CreateExpenseBodyDto,
): Promise<ApiResponse<ExpenseDto>> {
  return handleApi(() => postExpenseLine(documentId, body));
}

export async function updateExpenseLineAction(
  id: string,
  body: PatchExpenseBodyDto,
): Promise<ApiResponse<ExpenseDto>> {
  return handleApi(() => patchExpenseLine(id, body));
}

export async function deleteExpenseLineAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(() => deleteExpenseLine(id));
}

export async function acceptExpenseLineAction(
  id: string,
): Promise<ApiResponse<ExpenseDocumentDetailDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.financeWrite);
    return acceptExpenseLine(id);
  });
}

export async function returnExpenseLineAction(
  id: string,
  body: ReturnExpenseBodyDto,
): Promise<ApiResponse<ExpenseDocumentDetailDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.financeWrite);
    return returnExpenseLine(id, body);
  });
}
