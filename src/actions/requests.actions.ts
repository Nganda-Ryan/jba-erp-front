"use server";

import { handleApi } from "@/lib/api/handle-api";
import { getRequests } from "@/services/requests/requests.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  RequestListMode,
  RequestListQueryDto,
  RequestListResponseDto,
} from "@/types/dto/requests/requests.dto";

export async function findRequestsAction(
  mode: RequestListMode,
  query?: RequestListQueryDto,
): Promise<ApiResponse<RequestListResponseDto>> {
  return handleApi(() => getRequests(mode, query));
}
