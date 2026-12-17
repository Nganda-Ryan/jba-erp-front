"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  cancelLeaveRequestAction,
  createLeaveRequestAction,
  decideLeaveRequestAction,
  forwardLeaveRequestAction,
  findAllLeaveRequestsAction,
  findOneLeaveRequestAction,
  updateLeaveRequestAction,
} from "@/actions/leave-requests.actions";
import { invalidateRequests } from "@/hooks/useRequests";
import type {
  CreateLeaveRequestBodyDto,
  LeaveDecisionBodyDto,
  LeaveRequestListQueryDto,
  PatchLeaveRequestBodyDto,
} from "@/types/dto/leave/leave-requests.dto";

const leaveRootKey = ["leave-requests"] as const;

function invalidateLeave(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: [...leaveRootKey] });
  invalidateRequests(queryClient);
}

export function useLeaveRequestList(
  query: LeaveRequestListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...leaveRootKey, "list", query] as const,
    queryFn: () => findAllLeaveRequestsAction(query),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useLeaveRequest(id: string | null, enabled = true) {
  const requestId = id ?? "";
  return useQuery({
    queryKey: [...leaveRootKey, "detail", requestId] as const,
    queryFn: () => findOneLeaveRequestAction(requestId),
    enabled: enabled && requestId.length > 0,
  });
}

export function useLeaveRequestCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateLeaveRequestBodyDto) =>
      createLeaveRequestAction(body),
    onSuccess: (res) => {
      if (!res.error) invalidateLeave(queryClient);
    },
  });
}

export function useLeaveRequestUpdate(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchLeaveRequestBodyDto) =>
      updateLeaveRequestAction(id, body),
    onSuccess: (res) => {
      if (!res.error) invalidateLeave(queryClient);
    },
  });
}

export function useLeaveRequestDecide(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: LeaveDecisionBodyDto) =>
      decideLeaveRequestAction(id, body),
    onSuccess: (res) => {
      if (!res.error) invalidateLeave(queryClient);
    },
  });
}

export function useLeaveRequestForward() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => forwardLeaveRequestAction(id),
    onSuccess: (res) => {
      if (!res.error) invalidateLeave(queryClient);
    },
  });
}

export function useLeaveRequestCancel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cancelLeaveRequestAction(id),
    onSuccess: (res) => {
      if (!res.error) invalidateLeave(queryClient);
    },
  });
}
