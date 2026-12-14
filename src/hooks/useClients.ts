"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createClientAction,
  findClientAction,
  findClientProjectsAction,
  findClientsAction,
  removeClientAction,
  updateClientAction,
} from "@/actions/clients.actions";
import type {
  ClientListQueryDto,
  ClientProjectsListQueryDto,
  CreateClientBodyDto,
  PatchClientBodyDto,
} from "@/types/dto/clients/clients.dto";

function toClientListQueryArgs(query: ClientListQueryDto): ClientListQueryDto {
  const next: ClientListQueryDto = {
    page: query.page,
    limit: query.limit,
    order: query.order,
    orderBy: query.orderBy,
  };
  if (query.ownerId) next.ownerId = query.ownerId;
  const q = query.q?.trim();
  if (q) next.q = q;
  return next;
}

const clientsRootKey = ["clients"] as const;
const STALE_MS = 30_000;

export function useClientList(query: ClientListQueryDto, enabled = true) {
  return useQuery({
    queryKey: [...clientsRootKey, "list", query] as const,
    queryFn: () => findClientsAction(toClientListQueryArgs(query)),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: STALE_MS,
  });
}

export function useClient(clientId: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: [...clientsRootKey, "detail", clientId] as const,
    queryFn: () => findClientAction(clientId!),
    enabled: enabled && Boolean(clientId),
    staleTime: STALE_MS,
  });
}

export function useClientProjects(
  clientId: string,
  query: ClientProjectsListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...clientsRootKey, "projects", clientId, query] as const,
    queryFn: () => findClientProjectsAction(clientId, query),
    enabled: enabled && Boolean(clientId),
    placeholderData: keepPreviousData,
    staleTime: STALE_MS,
  });
}

export function useClientCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateClientBodyDto) => createClientAction(body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...clientsRootKey] });
      }
    },
  });
}

export function useClientUpdate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: PatchClientBodyDto }) =>
      updateClientAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...clientsRootKey] });
      }
    },
  });
}

export function useClientDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (clientId: string) => removeClientAction(clientId),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...clientsRootKey] });
      }
    },
  });
}