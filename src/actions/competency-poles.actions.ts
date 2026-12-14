"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import {
  deleteCompetencyPole,
  getCompetencyPole,
  getCompetencyPoles,
  patchCompetencyPole,
  postCompetencyPole,
} from "@/services/organization/competency-poles.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CompetencyPoleDetailDto,
  CompetencyPoleDto,
  CompetencyPoleListQueryDto,
  CreateCompetencyPoleBodyDto,
  PatchCompetencyPoleBodyDto,
} from "@/types/dto/organization/competency-poles.dto";

async function assertPoleWrite() {
  await requireCatalogPermissionForAction(CATALOG_PERMISSION.polesWrite);
}

export async function findAllCompetencyPolesAction(
  query?: CompetencyPoleListQueryDto,
): Promise<ApiResponse<CompetencyPoleDto[]>> {
  return handleApi(() => getCompetencyPoles(query));
}

export async function findOneCompetencyPoleAction(
  id: string,
): Promise<ApiResponse<CompetencyPoleDetailDto>> {
  return handleApi(() => getCompetencyPole(id));
}

export async function createCompetencyPoleAction(
  body: CreateCompetencyPoleBodyDto,
): Promise<ApiResponse<CompetencyPoleDto>> {
  return handleApi(async () => {
    await assertPoleWrite();
    return postCompetencyPole(body);
  });
}

export async function updateCompetencyPoleAction(
  id: string,
  body: PatchCompetencyPoleBodyDto,
): Promise<ApiResponse<CompetencyPoleDto>> {
  return handleApi(async () => {
    await assertPoleWrite();
    return patchCompetencyPole(id, body);
  });
}

export async function deleteCompetencyPoleAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(async () => {
    await assertPoleWrite();
    return deleteCompetencyPole(id);
  });
}