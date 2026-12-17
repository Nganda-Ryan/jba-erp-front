"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  getRemoteRequest,
  postRemoteRequest,
  postRemoteRequestCancel,
  postRemoteRequestDecision,
  postRemoteRequestForward,
} from "@/services/remote/remote-requests.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateRemoteRequestBodyDto,
  RemoteDecisionBodyDto,
  RemoteRequestDto,
} from "@/types/dto/remote/remote-requests.dto";

export async function findOneRemoteRequestAction(
  id: string,
): Promise<ApiResponse<RemoteRequestDto>> {
  return handleApi(() => getRemoteRequest(id));
}

export async function createRemoteRequestAction(
  body: CreateRemoteRequestBodyDto,
): Promise<ApiResponse<RemoteRequestDto>> {
  return handleApi(() => postRemoteRequest(body));
}

export async function decideRemoteRequestAction(
  id: string,
  body: RemoteDecisionBodyDto,
): Promise<ApiResponse<RemoteRequestDto>> {
  return handleApi(() => postRemoteRequestDecision(id, body));
}

export async function cancelRemoteRequestAction(
  id: string,
): Promise<ApiResponse<RemoteRequestDto>> {
  return handleApi(() => postRemoteRequestCancel(id));
}

export async function forwardRemoteRequestAction(
  id: string,
): Promise<ApiResponse<RemoteRequestDto>> {
  return handleApi(() => postRemoteRequestForward(id));
}
