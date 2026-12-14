"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  activateEmploymentContract,
  createEmploymentContract,
  deleteEmploymentContract,
  listEmploymentContracts,
  patchEmploymentContract,
  reactivateEmploymentContract,
  suspendEmploymentContract,
  terminateEmploymentContract,
} from "@/services/hr/employment-contracts.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateEmploymentContractBodyDto,
  EmploymentContractDto,
  PatchEmploymentContractBodyDto,
  TerminateEmploymentContractBodyDto,
} from "@/types/dto/hr/employment-contracts.dto";

export async function listEmploymentContractsAction(
  userId: string,
): Promise<ApiResponse<EmploymentContractDto[]>> {
  return handleApi(() => listEmploymentContracts(userId));
}

export async function createEmploymentContractAction(
  userId: string,
  body: CreateEmploymentContractBodyDto,
): Promise<ApiResponse<EmploymentContractDto>> {
  return handleApi(() => createEmploymentContract(userId, body));
}

export async function patchEmploymentContractAction(
  userId: string,
  id: string,
  body: PatchEmploymentContractBodyDto,
): Promise<ApiResponse<EmploymentContractDto>> {
  return handleApi(() => patchEmploymentContract(userId, id, body));
}

export async function activateEmploymentContractAction(
  userId: string,
  id: string,
): Promise<ApiResponse<EmploymentContractDto>> {
  return handleApi(() => activateEmploymentContract(userId, id));
}

export async function suspendEmploymentContractAction(
  userId: string,
  id: string,
): Promise<ApiResponse<EmploymentContractDto>> {
  return handleApi(() => suspendEmploymentContract(userId, id));
}

export async function reactivateEmploymentContractAction(
  userId: string,
  id: string,
): Promise<ApiResponse<EmploymentContractDto>> {
  return handleApi(() => reactivateEmploymentContract(userId, id));
}

export async function terminateEmploymentContractAction(
  userId: string,
  id: string,
  body: TerminateEmploymentContractBodyDto,
): Promise<ApiResponse<EmploymentContractDto>> {
  return handleApi(() => terminateEmploymentContract(userId, id, body));
}

export async function deleteEmploymentContractAction(
  userId: string,
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(() => deleteEmploymentContract(userId, id));
}
