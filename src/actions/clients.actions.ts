"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import {
  deleteClient,
  getClient,
  getClientProjects,
  getClients,
  patchClient,
  postClient,
} from "@/services/clients/clients.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  ClientDto,
  ClientListResponseDto,
  ClientListQueryDto,
  ClientProjectsListQueryDto,
  ClientProjectsListResponseDto,
  ClientSummaryDto,
  CreateClientBodyDto,
  PatchClientBodyDto,
} from "@/types/dto/clients/clients.dto";

function toClientListQuery(query?: ClientListQueryDto): ClientListQueryDto | undefined {
  if (!query) return undefined;
  const next: ClientListQueryDto = {};
  if (query.page !== undefined) next.page = query.page;
  if (query.limit !== undefined) next.limit = query.limit;
  if (query.order !== undefined) next.order = query.order;
  if (query.orderBy !== undefined) next.orderBy = query.orderBy;
  if (query.ownerId) next.ownerId = query.ownerId;
  const q = query.q?.trim();
  if (q) next.q = q;
  return next;
}

export async function findClientsAction(
  query?: ClientListQueryDto,
): Promise<ApiResponse<ClientListResponseDto>> {
  return handleApi(() => getClients(toClientListQuery(query)));
}

export async function findClientAction(
  clientId: string,
): Promise<ApiResponse<ClientDto | ClientSummaryDto>> {
  return handleApi(() => getClient(clientId));
}

export async function findClientProjectsAction(
  clientId: string,
  query?: ClientProjectsListQueryDto,
): Promise<ApiResponse<ClientProjectsListResponseDto>> {
  return handleApi(() => getClientProjects(clientId, query));
}

export async function createClientAction(
  body: CreateClientBodyDto,
): Promise<ApiResponse<ClientDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.clientsWrite);
    return postClient(body);
  });
}

export async function updateClientAction(
  clientId: string,
  body: PatchClientBodyDto,
): Promise<ApiResponse<ClientDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.clientsWrite);
    return patchClient(clientId, body);
  });
}

export async function removeClientAction(
  clientId: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.clientsWrite);
    return deleteClient(clientId);
  });
}