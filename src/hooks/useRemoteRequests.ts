"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  cancelRemoteRequestAction,
  createRemoteRequestAction,
  decideRemoteRequestAction,
  forwardRemoteRequestAction,
  findOneRemoteRequestAction,
} from "@/actions/remote-requests.actions";
import { invalidateRequests } from "@/hooks/useRequests";
import type {
  CreateRemoteRequestBodyDto,
  RemoteDecisionBodyDto,
} from "@/types/dto/remote/remote-requests.dto";

const remoteRequestsRootKey = ["remote-requests"] as const;

function invalidateRemoteRequests(queryClient: QueryClient) {
  void queryClient.invalidateQueries({
    queryKey: [...remoteRequestsRootKey],
  });
  invalidateRequests(queryClient);
}

export function useRemoteRequest(id: string | null, enabled = true) {
  const requestId = id ?? "";
  return useQuery({
    queryKey: [...remoteRequestsRootKey, "detail", requestId] as const,
    queryFn: () => findOneRemoteRequestAction(requestId),
    enabled: enabled && requestId.length > 0,
  });
}

export function useRemoteRequestCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateRemoteRequestBodyDto) =>
      createRemoteRequestAction(body),
    onSuccess: (res) => {
      if (!res.error) invalidateRemoteRequests(queryClient);
    },
  });
}

export function useRemoteRequestDecide(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: RemoteDecisionBodyDto) =>
      decideRemoteRequestAction(id, body),
    onSuccess: (res) => {
      if (!res.error) invalidateRemoteRequests(queryClient);
    },
  });
}

export function useRemoteRequestForward() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => forwardRemoteRequestAction(id),
    onSuccess: (res) => {
      if (!res.error) invalidateRemoteRequests(queryClient);
    },
  });
}

export function useRemoteRequestCancel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cancelRemoteRequestAction(id),
    onSuccess: (res) => {
      if (!res.error) invalidateRemoteRequests(queryClient);
    },
  });
}
