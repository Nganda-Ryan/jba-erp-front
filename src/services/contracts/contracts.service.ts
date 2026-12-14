import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  ContractListQueryDto,
  ContractListResponseDto,
} from "@/types/dto/contracts/contracts.dto";

export async function getContracts(
  query?: ContractListQueryDto,
): Promise<ContractListResponseDto> {
  const { data } = await apiPrivate.get<ContractListResponseDto>("api/v1/contracts", {
    params: {
      page: query?.page,
      limit: query?.limit,
      order: query?.order,
      orderBy: query?.orderBy,
      clientId: query?.clientId,
      type: query?.type,
      signed: query?.signed === undefined ? undefined : query.signed ? "true" : "false",
    },
  });
  return data;
}