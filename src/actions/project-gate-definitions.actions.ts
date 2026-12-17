"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import {
  deleteProjectGateDefinition,
  getProjectGateDefinitions,
  patchProjectGateDefinition,
  postProjectGateDefinition,
} from "@/services/projects/project-gate-definitions.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateProjectGateDefinitionBodyDto,
  PatchProjectGateDefinitionBodyDto,
  ProjectGateDefinitionListQueryDto,
  ProjectGateDefinitionListResponseDto,
  ProjectGateDefinitionDto,
} from "@/types/dto/projects/project-gate-definitions.dto";

async function assertWrite() {
  await requireCatalogPermissionForAction(
    CATALOG_PERMISSION.projectGateTemplatesWrite,
  );
}

export async function findProjectGateDefinitionsAction(
  query?: ProjectGateDefinitionListQueryDto,
): Promise<ApiResponse<ProjectGateDefinitionListResponseDto>> {
  return handleApi(() => getProjectGateDefinitions(query));
}

export async function createProjectGateDefinitionAction(
  body: CreateProjectGateDefinitionBodyDto,
): Promise<ApiResponse<ProjectGateDefinitionDto>> {
  return handleApi(async () => {
    await assertWrite();
    return postProjectGateDefinition(body);
  });
}

export async function updateProjectGateDefinitionAction(
  id: string,
  body: PatchProjectGateDefinitionBodyDto,
): Promise<ApiResponse<ProjectGateDefinitionDto>> {
  return handleApi(async () => {
    await assertWrite();
    return patchProjectGateDefinition(id, body);
  });
}

export async function deleteProjectGateDefinitionAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(async () => {
    await assertWrite();
    return deleteProjectGateDefinition(id);
  });
}
