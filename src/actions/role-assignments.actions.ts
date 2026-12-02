"use server";

import { handleApi } from "@/lib/api/handle-api";
import { requireSomeRole } from "@/lib/rbac/require-role";
import { ROLE } from "@/lib/rbac/roles";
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

const WRITE_ROLES = [ROLE.SYS_ADMIN, ROLE.GERANT, ROLE.ASS_ADMIN] as const;

async function assertRoleAssignmentWrite() {
  await requireSomeRole(WRITE_ROLES);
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