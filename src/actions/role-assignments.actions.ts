"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import {
  deleteRoleAssignment,
  getUserRoleAssignments,
  patchRoleAssignment,
  postUserRoleAssignment,
} from "@/services/roles/role-assignments.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateRoleAssignmentBodyDto,
  PatchRoleAssignmentBodyDto,
  RoleAssignmentDto,
  RoleAssignmentListQueryDto,
} from "@/types/dto/roles/role-assignments.dto";

async function assertRoleAssignmentWrite() {
  await requireCatalogPermissionForAction(CATALOG_PERMISSION.rolesWrite);
}

export async function listUserRoleAssignmentsAction(
  userId: string,
  query?: RoleAssignmentListQueryDto,
): Promise<ApiResponse<RoleAssignmentDto[]>> {
  return handleApi(() => getUserRoleAssignments(userId, query));
}

export async function createUserRoleAssignmentAction(
  userId: string,
  body: CreateRoleAssignmentBodyDto,
): Promise<ApiResponse<RoleAssignmentDto>> {
  await assertRoleAssignmentWrite();
  return handleApi(() => postUserRoleAssignment(userId, body));
}

export async function updateRoleAssignmentAction(
  id: string,
  body: PatchRoleAssignmentBodyDto,
): Promise<ApiResponse<RoleAssignmentDto>> {
  await assertRoleAssignmentWrite();
  return handleApi(() => patchRoleAssignment(id, body));
}

export async function removeRoleAssignmentAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  await assertRoleAssignmentWrite();
  return handleApi(() => deleteRoleAssignment(id));
}