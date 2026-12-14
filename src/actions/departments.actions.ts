"use server";

import { handleApi } from "@/lib/api/handle-api";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import {
  deleteDepartment,
  getDepartment,
  getDepartments,
  patchDepartment,
  postDepartment,
} from "@/services/organization/departments.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateDepartmentBodyDto,
  DepartmentDetailDto,
  DepartmentDto,
  PatchDepartmentBodyDto,
} from "@/types/dto/organization/departments.dto";

async function assertDepartmentWrite() {
  await requireCatalogPermissionForAction(CATALOG_PERMISSION.departmentsWrite);
}

export async function findAllDepartmentsAction(): Promise<ApiResponse<DepartmentDto[]>> {
  return handleApi(() => getDepartments());
}

export async function findOneDepartmentAction(
  id: string,
): Promise<ApiResponse<DepartmentDetailDto>> {
  return handleApi(() => getDepartment(id));
}

export async function createDepartmentAction(
  body: CreateDepartmentBodyDto,
): Promise<ApiResponse<DepartmentDto>> {
  return handleApi(async () => {
    await assertDepartmentWrite();
    return postDepartment(body);
  });
}

export async function updateDepartmentAction(
  id: string,
  body: PatchDepartmentBodyDto,
): Promise<ApiResponse<DepartmentDto>> {
  return handleApi(async () => {
    await assertDepartmentWrite();
    return patchDepartment(id, body);
  });
}

export async function deleteDepartmentAction(
  id: string,
): Promise<ApiResponse<{ ok: true }>> {
  return handleApi(async () => {
    await assertDepartmentWrite();
    return deleteDepartment(id);
  });
}
