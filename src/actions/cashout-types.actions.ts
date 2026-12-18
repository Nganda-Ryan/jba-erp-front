"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import {
  deleteCashoutType,
  getActiveCashoutTypes,
  getCashoutType,
  getCashoutTypes,
  patchCashoutType,
  postCashoutType,
} from "@/services/finance/cashout-types.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CashoutTypeDto,
  CashoutTypeListQueryDto,
  CashoutTypeListResponseDto,
  CreateCashoutTypeBodyDto,
  PatchCashoutTypeBodyDto,
} from "@/types/dto/finance/cashout-types.dto";

async function assertWrite() {
  await requireCatalogPermissionForAction(CATALOG_PERMISSION.financeWrite);
}

export async function findCashoutTypesAction(
  query?: CashoutTypeListQueryDto,
): Promise<ApiResponse<CashoutTypeListResponseDto>> {
  return handleApi(() => getCashoutTypes(query));
}

export async function findActiveCashoutTypesAction(): Promise<
  ApiResponse<CashoutTypeDto[]>
> {
  return handleApi(() => getActiveCashoutTypes());
}

export async function findCashoutTypeAction(
  id: string,
): Promise<ApiResponse<CashoutTypeDto>> {
  return handleApi(() => getCashoutType(id));
}

export async function createCashoutTypeAction(
  body: CreateCashoutTypeBodyDto,
): Promise<ApiResponse<CashoutTypeDto>> {
  return handleApi(async () => {
    await assertWrite();
    return postCashoutType(body);
  });
}

export async function updateCashoutTypeAction(
  id: string,
  body: PatchCashoutTypeBodyDto,
): Promise<ApiResponse<CashoutTypeDto>> {
  return handleApi(async () => {
    await assertWrite();
    return patchCashoutType(id, body);
  });
}

export async function deleteCashoutTypeAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(async () => {
    await assertWrite();
    return deleteCashoutType(id);
  });
}
