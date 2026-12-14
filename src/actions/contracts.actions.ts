"use server";

import { handleApi } from "@/lib/api/handle-api";
import { getContracts } from "@/services/contracts/contracts.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  ContractListQueryDto,
  ContractListResponseDto,
} from "@/types/dto/contracts/contracts.dto";

export async function findContractsAction(
  query?: ContractListQueryDto,
): Promise<ApiResponse<ContractListResponseDto>> {
  return handleApi(() => getContracts(query));
}