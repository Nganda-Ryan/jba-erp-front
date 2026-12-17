"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  getLeaveRequest,
  getLeaveRequests,
  patchLeaveRequest,
  postLeaveCancel,
  postLeaveDecision,
  postLeaveForward,
  postLeaveRequest,
} from "@/services/leave/leave-requests.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateLeaveRequestBodyDto,
  LeaveDecisionBodyDto,
  LeaveRequestDto,
  LeaveRequestListQueryDto,
  LeaveRequestListResponseDto,
  PatchLeaveRequestBodyDto,
} from "@/types/dto/leave/leave-requests.dto";

export async function findAllLeaveRequestsAction(
  query?: LeaveRequestListQueryDto,
): Promise<ApiResponse<LeaveRequestListResponseDto>> {
  return handleApi(() => getLeaveRequests(query));
}

export async function findOneLeaveRequestAction(
  id: string,
): Promise<ApiResponse<LeaveRequestDto>> {
  return handleApi(() => getLeaveRequest(id));
}

export async function createLeaveRequestAction(
  body: CreateLeaveRequestBodyDto,
): Promise<ApiResponse<LeaveRequestDto>> {
  return handleApi(() => postLeaveRequest(body));
}

export async function updateLeaveRequestAction(
  id: string,
  body: PatchLeaveRequestBodyDto,
): Promise<ApiResponse<LeaveRequestDto>> {
  return handleApi(() => patchLeaveRequest(id, body));
}

export async function decideLeaveRequestAction(
  id: string,
  body: LeaveDecisionBodyDto,
): Promise<ApiResponse<LeaveRequestDto>> {
  return handleApi(() => postLeaveDecision(id, body));
}

export async function cancelLeaveRequestAction(
  id: string,
): Promise<ApiResponse<LeaveRequestDto>> {
  return handleApi(() => postLeaveCancel(id));
}

export async function forwardLeaveRequestAction(
  id: string,
): Promise<ApiResponse<LeaveRequestDto>> {
  return handleApi(() => postLeaveForward(id));
}
