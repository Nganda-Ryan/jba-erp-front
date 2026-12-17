import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CreateRemoteRequestBodyDto,
  RemoteDecisionBodyDto,
  RemoteRequestDto,
} from "@/types/dto/remote/remote-requests.dto";

export async function getRemoteRequest(
  id: string,
): Promise<RemoteRequestDto> {
  const { data } = await apiPrivate.get<RemoteRequestDto>(
    `api/v1/remote-requests/${id}`,
  );
  return data;
}

export async function postRemoteRequest(
  body: CreateRemoteRequestBodyDto,
): Promise<RemoteRequestDto> {
  const { data } = await apiPrivate.post<RemoteRequestDto>(
    "api/v1/remote-requests",
    body,
  );
  return data;
}

export async function postRemoteRequestDecision(
  id: string,
  body: RemoteDecisionBodyDto,
): Promise<RemoteRequestDto> {
  const { data } = await apiPrivate.post<RemoteRequestDto>(
    `api/v1/remote-requests/${id}/decision`,
    body,
  );
  return data;
}

export async function postRemoteRequestForward(
  id: string,
): Promise<RemoteRequestDto> {
  const { data } = await apiPrivate.post<RemoteRequestDto>(
    `api/v1/remote-requests/${id}/forward`,
    {},
  );
  return data;
}

export async function postRemoteRequestCancel(
  id: string,
): Promise<RemoteRequestDto> {
  const { data } = await apiPrivate.post<RemoteRequestDto>(
    `api/v1/remote-requests/${id}/cancel`,
  );
  return data;
}

export const remoteRequestsService = {
  findOne: getRemoteRequest,
  create: postRemoteRequest,
  decide: postRemoteRequestDecision,
  cancel: postRemoteRequestCancel,
};
