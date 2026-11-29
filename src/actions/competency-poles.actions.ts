"use server";

import { handleApi } from "@/lib/api/handle-api";
import { requireSomeRole } from "@/lib/rbac/require-role";
import { POLE_WRITE_ROLES } from "@/lib/rbac/roles";
import {
  deleteCompetencyPole,
  getCompetencyPole,
  getCompetencyPoles,
  patchCompetencyPole,
  postCompetencyPole,
} from "@/services/organization/competency-poles.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CompetencyPoleDto,
  CompetencyPoleListQueryDto,
  CreateCompetencyPoleBodyDto,
  PatchCompetencyPoleBodyDto,
} from "@/types/dto/organization/competency-poles.dto";

async function assertPoleWriteRole() {
  await requireSomeRole(POLE_WRITE_ROLES);
}

export async function findAllCompetencyPolesAction(
  query?: CompetencyPoleListQueryDto,
): Promise<ApiResponse<CompetencyPoleDto[]>> {
  return handleApi(() => getCompetencyPoles(query));
}

export async function findOneCompetencyPoleAction(
  id: string,
): Promise<ApiResponse<CompetencyPoleDto>> {
  return handleApi(() => getCompetencyPole(id));
}

export async function createCompetencyPoleAction(
  body: CreateCompetencyPoleBodyDto,
): Promise<ApiResponse<CompetencyPoleDto>> {
  return handleApi(async () => {
    await assertPoleWriteRole();
    return postCompetencyPole(body);
  });
}

export async function updateCompetencyPoleAction(
  id: string,
  body: PatchCompetencyPoleBodyDto,
): Promise<ApiResponse<CompetencyPoleDto>> {
  return handleApi(async () => {
    await assertPoleWriteRole();
    return patchCompetencyPole(id, body);
  });
}

export async function deleteCompetencyPoleAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(async () => {
    await assertPoleWriteRole();
    return deleteCompetencyPole(id);
  });
}