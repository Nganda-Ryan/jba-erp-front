import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CreateRoleAssignmentBodyDto,
  PatchRoleAssignmentBodyDto,
  RoleAssignmentDto,
  RoleAssignmentListQueryDto,
} from "@/types/dto/roles/role-assignments.dto";

export async function getUserRoleAssignments(
  userId: string,
  query?: RoleAssignmentListQueryDto,
): Promise<RoleAssignmentDto[]> {
  const { data } = await apiPrivate.get<RoleAssignmentDto[]>(
    `api/v1/users/${userId}/role-assignments`,
    { params: query },
  );
  return data;
}

export async function postUserRoleAssignment(
  userId: string,
  body: CreateRoleAssignmentBodyDto,
): Promise<RoleAssignmentDto> {
  const { data } = await apiPrivate.post<RoleAssignmentDto>(
    `api/v1/users/${userId}/role-assignments`,
    body,
  );
  return data;
}

export async function patchRoleAssignment(
  id: string,
  body: PatchRoleAssignmentBodyDto,
): Promise<RoleAssignmentDto> {
  const { data } = await apiPrivate.patch<RoleAssignmentDto>(
    `api/v1/role-assignments/${id}`,
    body,
  );
  return data;
}

export async function deleteRoleAssignment(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(
    `api/v1/role-assignments/${id}`,
  );
  return data;
}