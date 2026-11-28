"use server";

import { handleApi } from "@/lib/api/handle-api";
import { requireSomeRole } from "@/lib/rbac/require-role";
import { DEPARTMENT_WRITE_ROLES } from "@/lib/rbac/roles";
import { getCompetencyPoles } from "@/services/organization/competency-poles.service";
import {
  deleteDepartment,
  getDepartment,
  getDepartments,
  patchDepartment,
  postDepartment,
} from "@/services/organization/departments.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CompetencyPoleDto,
  CompetencyPoleListQueryDto,
  CreateDepartmentBodyDto,
  DepartmentDto,
  PatchDepartmentBodyDto,
} from "@/types/dto/organization/departments.dto";

async function assertDepartmentWriteRole() {
  await requireSomeRole(DEPARTMENT_WRITE_ROLES);
}

export async function findAllDepartmentsAction(): Promise<ApiResponse<DepartmentDto[]>> {
  return handleApi(() => getDepartments());
}

export async function findAllCompetencyPolesAction(
  query?: CompetencyPoleListQueryDto,
): Promise<ApiResponse<CompetencyPoleDto[]>> {
  return handleApi(() => getCompetencyPoles(query));
}

export async function findOneDepartmentAction(
  id: string,
): Promise<ApiResponse<DepartmentDto>> {
  return handleApi(() => getDepartment(id));
}

export async function createDepartmentAction(
  body: CreateDepartmentBodyDto,
): Promise<ApiResponse<DepartmentDto>> {
  return handleApi(async () => {
    await assertDepartmentWriteRole();
    return postDepartment(body);
  });
}

export async function updateDepartmentAction(
  id: string,
  body: PatchDepartmentBodyDto,
): Promise<ApiResponse<DepartmentDto>> {
  return handleApi(async () => {
    await assertDepartmentWriteRole();
    return patchDepartment(id, body);
  });
}

export async function deleteDepartmentAction(
  id: string,
): Promise<ApiResponse<{ ok: true }>> {
  return handleApi(async () => {
    await assertDepartmentWriteRole();
    return deleteDepartment(id);
  });
}
