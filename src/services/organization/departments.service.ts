import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CreateDepartmentBodyDto,
  DepartmentDetailDto,
  DepartmentDto,
  PatchDepartmentBodyDto,
} from "@/types/dto/organization/departments.dto";

export async function getDepartments(): Promise<DepartmentDto[]> {
  const { data } = await apiPrivate.get<DepartmentDto[]>("api/v1/departments");
  return data;
}

export async function getDepartment(id: string): Promise<DepartmentDetailDto> {
  const { data } = await apiPrivate.get<DepartmentDetailDto>(
    `api/v1/departments/${id}`,
  );
  return data;
}

export async function postDepartment(
  body: CreateDepartmentBodyDto,
): Promise<DepartmentDto> {
  const { data } = await apiPrivate.post<DepartmentDto>(
    "api/v1/departments",
    body,
  );
  return data;
}

export async function patchDepartment(
  id: string,
  body: PatchDepartmentBodyDto,
): Promise<DepartmentDto> {
  const { data } = await apiPrivate.patch<DepartmentDto>(
    `api/v1/departments/${id}`,
    body,
  );
  return data;
}

export async function deleteDepartment(id: string): Promise<{ ok: true }> {
  await apiPrivate.delete(`api/v1/departments/${id}`);
  return { ok: true };
}

export const departmentsService = {
  findAll: getDepartments,
  findOne: getDepartment,
  create: postDepartment,
  update: patchDepartment,
  remove: deleteDepartment,
};
