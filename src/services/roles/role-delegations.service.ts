import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CreateRoleDelegationBodyDto,
  RoleDelegationDto,
  RoleDelegationListQueryDto,
} from "@/types/dto/roles/role-delegations.dto";

export async function listRoleDelegations(
  query?: RoleDelegationListQueryDto,
): Promise<RoleDelegationDto[]> {
  const { data } = await apiPrivate.get<RoleDelegationDto[]>("api/v1/role-delegations", {
    params: {
      fromUserId: query?.fromUserId,
      toUserId: query?.toUserId,
      active:
        query?.active === undefined ? undefined : query.active ? "true" : "false",
    },
  });
  return data;
}

export async function createRoleDelegation(
  body: CreateRoleDelegationBodyDto,
): Promise<RoleDelegationDto> {
  const { data } = await apiPrivate.post<RoleDelegationDto>("api/v1/role-delegations", body);
  return data;
}
