import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CreateEmploymentContractBodyDto,
  EmploymentContractDto,
  PatchEmploymentContractBodyDto,
  TerminateEmploymentContractBodyDto,
} from "@/types/dto/hr/employment-contracts.dto";

function basePath(userId: string) {
  return `hr-api/v1/users/${userId}/employment-contracts`;
}

export async function listEmploymentContracts(
  userId: string,
): Promise<EmploymentContractDto[]> {
  const { data } = await apiPrivate.get<EmploymentContractDto[]>(basePath(userId));
  return data;
}

export async function createEmploymentContract(
  userId: string,
  body: CreateEmploymentContractBodyDto,
): Promise<EmploymentContractDto> {
  const { data } = await apiPrivate.post<EmploymentContractDto>(basePath(userId), body);
  return data;
}

export async function patchEmploymentContract(
  userId: string,
  id: string,
  body: PatchEmploymentContractBodyDto,
): Promise<EmploymentContractDto> {
  const { data } = await apiPrivate.patch<EmploymentContractDto>(`${basePath(userId)}/${id}`, body);
  return data;
}

export async function activateEmploymentContract(
  userId: string,
  id: string,
): Promise<EmploymentContractDto> {
  const { data } = await apiPrivate.post<EmploymentContractDto>(
    `${basePath(userId)}/${id}/activate`,
    {},
  );
  return data;
}

export async function suspendEmploymentContract(
  userId: string,
  id: string,
): Promise<EmploymentContractDto> {
  const { data } = await apiPrivate.post<EmploymentContractDto>(
    `${basePath(userId)}/${id}/suspend`,
    {},
  );
  return data;
}

export async function reactivateEmploymentContract(
  userId: string,
  id: string,
): Promise<EmploymentContractDto> {
  const { data } = await apiPrivate.post<EmploymentContractDto>(
    `${basePath(userId)}/${id}/reactivate`,
    {},
  );
  return data;
}

export async function terminateEmploymentContract(
  userId: string,
  id: string,
  body: TerminateEmploymentContractBodyDto,
): Promise<EmploymentContractDto> {
  const { data } = await apiPrivate.post<EmploymentContractDto>(
    `${basePath(userId)}/${id}/terminate`,
    body,
  );
  return data;
}

export async function deleteEmploymentContract(
  userId: string,
  id: string,
): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(`${basePath(userId)}/${id}`);
  return data;
}
