import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  RequestListMode,
  RequestListQueryDto,
  RequestListResponseDto,
} from "@/types/dto/requests/requests.dto";

/** Liste unifiée des congés, absences et demandes de télétravail. */
export async function getRequests(
  mode: RequestListMode,
  query: RequestListQueryDto = {},
): Promise<RequestListResponseDto> {
  const { data } = await apiPrivate.get<RequestListResponseDto>(
    mode === "self" ? "api/v1/requests/me" : "api/v1/requests",
    {
      params: {
        page: query.page ?? 1,
        limit: query.limit ?? 20,
        order: query.order ?? "DESC",
        type: query.type,
        status: query.status,
        from: query.from,
        to: query.to,
        q: query.q,
      },
    },
  );

  return {
    items: data.items ?? [],
    meta: data.meta,
  };
}

export const requestsService = {
  findAll: getRequests,
};
