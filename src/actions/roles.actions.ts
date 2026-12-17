"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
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

async function assertRoleWrite() {
  await requireCatalogPermissionForAction(CATALOG_PERMISSION.rolesWrite);
}

export async function findAllRolesAction(): Promise<ApiResponse<RoleListItemDto[]>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.rolesRead);
    return getRoles();
  });
}

export async function findOneRoleAction(id: string): Promise<ApiResponse<RoleDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.rolesRead);
    return getRole(id);
  });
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