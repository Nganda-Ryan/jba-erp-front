"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  createRoleDelegation,
  listRoleDelegations,
} from "@/services/roles/role-delegations.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateRoleDelegationBodyDto,
  RoleDelegationDto,
  RoleDelegationListQueryDto,
} from "@/types/dto/roles/role-delegations.dto";

export async function listRoleDelegationsAction(
  query?: RoleDelegationListQueryDto,
): Promise<ApiResponse<RoleDelegationDto[]>> {
  return handleApi(() => listRoleDelegations(query));
}

export async function createRoleDelegationAction(
  body: CreateRoleDelegationBodyDto,
): Promise<ApiResponse<RoleDelegationDto>> {
  return handleApi(() => createRoleDelegation(body));
}
