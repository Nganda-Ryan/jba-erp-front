import "server-only";

import { apiPrivate } from "@/lib/api/client";
import { compactQueryParams } from "@/lib/api/list-query-params";
import type {
  CashoutTypeDto,
  CashoutTypeListQueryDto,
  CashoutTypeListResponseDto,
  CreateCashoutTypeBodyDto,
  PatchCashoutTypeBodyDto,
} from "@/types/dto/finance/cashout-types.dto";

export async function getCashoutTypes(
  query?: CashoutTypeListQueryDto,
): Promise<CashoutTypeListResponseDto> {
  const { data } = await apiPrivate.get<CashoutTypeListResponseDto>(
    "api/v1/cashout-types",
    {
      params: compactQueryParams({
        page: query?.page,
        limit: query?.limit,
        order: query?.order,
        orderBy: query?.orderBy,
        q: query?.q?.trim() || undefined,
        isActive: query?.isActive,
      }),
    },
  );
  return data;
}

export async function getActiveCashoutTypes(): Promise<CashoutTypeDto[]> {
  const { data } = await apiPrivate.get<CashoutTypeDto[]>("api/v1/cashout-types/active");
  return data;
}

export async function getCashoutType(id: string): Promise<CashoutTypeDto> {
  const { data } = await apiPrivate.get<CashoutTypeDto>(`api/v1/cashout-types/${id}`);
  return data;
}

export async function postCashoutType(
  body: CreateCashoutTypeBodyDto,
): Promise<CashoutTypeDto> {
  const { data } = await apiPrivate.post<CashoutTypeDto>("api/v1/cashout-types", body);
  return data;
}

export async function patchCashoutType(
  id: string,
  body: PatchCashoutTypeBodyDto,
): Promise<CashoutTypeDto> {
  const { data } = await apiPrivate.patch<CashoutTypeDto>(
    `api/v1/cashout-types/${id}`,
    body,
  );
  return data;
}

export async function deleteCashoutType(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(`api/v1/cashout-types/${id}`);
  return data;
}
