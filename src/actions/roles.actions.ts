"use server";

import { handleApi } from "@/lib/api/handle-api";
import { requireSomeRole } from "@/lib/rbac/require-role";
import { ROLE } from "@/lib/rbac/roles";
import {
  deleteRole,
  getRole,
  getRoles,
  patchRole,
  postRole,
} from "@/services/roles/roles.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateRoleBodyDto,
  PatchRoleBodyDto,
  RoleDto,
  RoleListItemDto,
} from "@/types/dto/roles/roles.dto";

const ROLE_WRITE_ROLES = [ROLE.SYS_ADMIN, ROLE.GERANT] as const;

async function assertRoleWrite() {
  await requireSomeRole(ROLE_WRITE_ROLES);
}

export async function findAllRolesAction(): Promise<ApiResponse<RoleListItemDto[]>> {
  return handleApi(() => getRoles());
}

export async function findOneRoleAction(id: string): Promise<ApiResponse<RoleDto>> {
  return handleApi(() => getRole(id));
}

export async function createRoleAction(
  body: CreateRoleBodyDto,
): Promise<ApiResponse<RoleDto>> {
  return handleApi(async () => {
    await assertRoleWrite();
    return postRole(body);
  });
}

export async function updateRoleAction(
  id: string,
  body: PatchRoleBodyDto,
): Promise<ApiResponse<RoleDto>> {
  return handleApi(async () => {
    await assertRoleWrite();
    return patchRole(id, body);
  });
}

export async function removeRoleAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(async () => {
    await assertRoleWrite();
    return deleteRole(id);
  });
}