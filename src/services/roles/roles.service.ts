import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CreateRoleBodyDto,
  PatchRoleBodyDto,
  RoleDto,
  RoleListItemDto,
} from "@/types/dto/roles/roles.dto";

export async function getRoles(): Promise<RoleListItemDto[]> {
  const { data } = await apiPrivate.get<RoleListItemDto[]>("api/v1/roles");
  return data;
}

export async function getRole(id: string): Promise<RoleDto> {
  const { data } = await apiPrivate.get<RoleDto>(`api/v1/roles/${id}`);
  return data;
}

export async function postRole(body: CreateRoleBodyDto): Promise<RoleDto> {
  const { data } = await apiPrivate.post<RoleDto>("api/v1/roles", body);
  return data;
}

export async function patchRole(id: string, body: PatchRoleBodyDto): Promise<RoleDto> {
  const { data } = await apiPrivate.patch<RoleDto>(`api/v1/roles/${id}`, body);
  return data;
}

export async function deleteRole(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(`api/v1/roles/${id}`);
  return data;
}