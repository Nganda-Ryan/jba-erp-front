import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CreateLeaveRequestBodyDto,
  LeaveDecisionBodyDto,
  LeaveRequestDto,
  LeaveRequestListQueryDto,
  LeaveRequestListResponseDto,
  PatchLeaveRequestBodyDto,
} from "@/types/dto/leave/leave-requests.dto";

function normalizeList(
  payload: LeaveRequestDto[] | LeaveRequestListResponseDto,
): LeaveRequestListResponseDto {
  if (Array.isArray(payload)) {
    return { items: payload };
  }
  return { items: payload.items ?? [] };
}

export async function getLeaveRequests(
  query?: LeaveRequestListQueryDto,
): Promise<LeaveRequestListResponseDto> {
  const { data } = await apiPrivate.get<
    LeaveRequestDto[] | LeaveRequestListResponseDto
  >("api/v1/leave-requests", {
    params: {
      userId: query?.userId,
      status: query?.status,
      from: query?.from,
      to: query?.to,
    },
  });
  return normalizeList(data);
}

export async function getLeaveRequest(id: string): Promise<LeaveRequestDto> {
  const { data } = await apiPrivate.get<LeaveRequestDto>(
    `api/v1/leave-requests/${id}`,
  );
  return data;
}

export async function postLeaveRequest(
  body: CreateLeaveRequestBodyDto,
): Promise<LeaveRequestDto> {
  const payload: CreateLeaveRequestBodyDto = {
    startDate: body.startDate,
    endDate: body.endDate,
  };
  if (body.userId) payload.userId = body.userId;
  if (body.projectId) payload.projectId = body.projectId;
  if (body.noticeOverrideReason) {
    payload.noticeOverrideReason = body.noticeOverrideReason;
  }
  const { data } = await apiPrivate.post<LeaveRequestDto>(
    "api/v1/leave-requests",
    payload,
  );
  return data;
}

export async function patchLeaveRequest(
  id: string,
  body: PatchLeaveRequestBodyDto,
): Promise<LeaveRequestDto> {
  const { data } = await apiPrivate.patch<LeaveRequestDto>(
    `api/v1/leave-requests/${id}`,
    body,
  );
  return data;
}

export async function postLeaveDecision(
  id: string,
  body: LeaveDecisionBodyDto,
): Promise<LeaveRequestDto> {
  const { data } = await apiPrivate.post<LeaveRequestDto>(
    `api/v1/leave-requests/${id}/decision`,
    body,
  );
  return data;
}

export async function postLeaveForward(id: string): Promise<LeaveRequestDto> {
  const { data } = await apiPrivate.post<LeaveRequestDto>(
    `api/v1/leave-requests/${id}/forward`,
    {},
  );
  return data;
}

export async function postLeaveCancel(id: string): Promise<LeaveRequestDto> {
  const { data } = await apiPrivate.post<LeaveRequestDto>(
    `api/v1/leave-requests/${id}/cancel`,
  );
  return data;
}

export const leaveRequestsService = {
  findAll: getLeaveRequests,
  findOne: getLeaveRequest,
  create: postLeaveRequest,
  update: patchLeaveRequest,
  decide: postLeaveDecision,
  forward: postLeaveForward,
  cancel: postLeaveCancel,
};
