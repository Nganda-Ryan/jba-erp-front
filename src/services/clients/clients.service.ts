import "server-only";

import { apiPrivate } from "@/lib/api/client";
import { compactQueryParams } from "@/lib/api/list-query-params";
import type {
  ClientDto,
  ClientListQueryDto,
  ClientListResponseDto,
  ClientProjectsListQueryDto,
  ClientProjectsListResponseDto,
  ClientSummaryDto,
  CreateClientBodyDto,
  PatchClientBodyDto,
} from "@/types/dto/clients/clients.dto";

export async function getClients(
  query?: ClientListQueryDto,
): Promise<ClientListResponseDto> {
  const { data } = await apiPrivate.get<ClientListResponseDto>("api/v1/clients", {
    params: compactQueryParams({
      page: query?.page,
      limit: query?.limit,
      order: query?.order,
      orderBy: query?.orderBy,
      ownerId: query?.ownerId,
      q: query?.q?.trim() || undefined,
    }),
  });
  return data;
}

export async function getClient(id: string): Promise<ClientDto | ClientSummaryDto> {
  const { data } = await apiPrivate.get<ClientDto | ClientSummaryDto>(
    `api/v1/clients/${id}`,
  );
  return data;
}

export async function getClientProjects(
  clientId: string,
  query?: ClientProjectsListQueryDto,
): Promise<ClientProjectsListResponseDto> {
  const { data } = await apiPrivate.get<ClientProjectsListResponseDto>(
    `api/v1/clients/${clientId}/projects`,
    {
      params: compactQueryParams({
        page: query?.page,
        limit: query?.limit,
        order: query?.order,
        orderBy: query?.orderBy,
        type: query?.type,
        healthStatus: query?.healthStatus,
      }),
    },
  );
  return data;
}

export async function postClient(body: CreateClientBodyDto): Promise<ClientDto> {
  const { data } = await apiPrivate.post<ClientDto>("api/v1/clients", body);
  return data;
}

export async function patchClient(
  id: string,
  body: PatchClientBodyDto,
): Promise<ClientDto> {
  const { data } = await apiPrivate.patch<ClientDto>(`api/v1/clients/${id}`, body);
  return data;
}

export async function deleteClient(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(`api/v1/clients/${id}`);
  return data;
}