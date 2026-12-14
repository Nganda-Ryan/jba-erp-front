"use client";

import {
  keepPreviousData,
  useQuery,
  type QueryClient,
} from "@tanstack/react-query";

import { findRequestsAction } from "@/actions/requests.actions";
import type {
  RequestListMode,
  RequestListQueryDto,
} from "@/types/dto/requests/requests.dto";

const requestsRootKey = ["requests"] as const;

/** Rafraîchit toutes les listes agrégées après une mutation d'un type de demande. */
export function invalidateRequests(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: [...requestsRootKey] });
}

export function useRequestList(
  mode: RequestListMode,
  query: RequestListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...requestsRootKey, "list", mode, query] as const,
    queryFn: () => findRequestsAction(mode, query),
    enabled,
    placeholderData: keepPreviousData,
  });
}
