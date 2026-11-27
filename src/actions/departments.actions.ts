"use server";

import { handleApi } from "@/lib/api/handle-api";
import { requireSomeRole } from "@/lib/rbac/require-role";
import { DEPARTMENT_WRITE_ROLES } from "@/lib/rbac/roles";
import { competencyPolesService } from "@/services/organization/competency-poles.service";
import { departmentsService } from "@/services/organization/departments.service";
import type {
  CompetencyPoleListQueryDto,
  CreateDepartmentBodyDto,
  PatchDepartmentBodyDto,
} from "@/types/dto/organization/departments.dto";

async function assertDepartmentWriteRole() {
  await requireSomeRole(DEPARTMENT_WRITE_ROLES);
}

export async function findAllDepartmentsAction() {
  return handleApi(() => departmentsService.findAll());
}

export async function findAllCompetencyPolesAction(
  query?: CompetencyPoleListQueryDto,
) {
  return handleApi(() => competencyPolesService.findAll(query));
}

export async function findOneDepartmentAction(id: string) {
  return handleApi(() => departmentsService.findOne(id));
}

export async function createDepartmentAction(body: CreateDepartmentBodyDto) {
  return handleApi(async () => {
    await assertDepartmentWriteRole();
    return departmentsService.create(body);
  });
}

export async function updateDepartmentAction(
  id: string,
  body: PatchDepartmentBodyDto,
) {
  return handleApi(async () => {
    await assertDepartmentWriteRole();
    return departmentsService.update(id, body);
  });
}

export async function deleteDepartmentAction(id: string) {
  return handleApi(async () => {
    await assertDepartmentWriteRole();
    return departmentsService.remove(id);
  });
}
