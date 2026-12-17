"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import {
  deleteProjectGateTemplate,
  getProjectGateTemplate,
  getProjectGateTemplates,
  patchProjectGateTemplate,
  postProjectGateTemplate,
} from "@/services/projects/project-gate-templates.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateProjectGateTemplateBodyDto,
  PatchProjectGateTemplateBodyDto,
  ProjectGateTemplateDto,
  ProjectGateTemplateListQueryDto,
  ProjectGateTemplateListResponseDto,
} from "@/types/dto/projects/project-gate-templates.dto";

async function assertWrite() {
  await requireCatalogPermissionForAction(
    CATALOG_PERMISSION.projectGateTemplatesWrite,
  );
}

export async function findProjectGateTemplatesAction(
  query?: ProjectGateTemplateListQueryDto,
): Promise<ApiResponse<ProjectGateTemplateListResponseDto>> {
  return handleApi(() => getProjectGateTemplates(query));
}

export async function findProjectGateTemplateAction(
  id: string,
): Promise<ApiResponse<ProjectGateTemplateDto>> {
  return handleApi(() => getProjectGateTemplate(id));
}

export async function createProjectGateTemplateAction(
  body: CreateProjectGateTemplateBodyDto,
): Promise<ApiResponse<ProjectGateTemplateDto>> {
  return handleApi(async () => {
    await assertWrite();
    return postProjectGateTemplate(body);
  });
}

export async function updateProjectGateTemplateAction(
  id: string,
  body: PatchProjectGateTemplateBodyDto,
): Promise<ApiResponse<ProjectGateTemplateDto>> {
  return handleApi(async () => {
    await assertWrite();
    return patchProjectGateTemplate(id, body);
  });
}

export async function deleteProjectGateTemplateAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(async () => {
    await assertWrite();
    return deleteProjectGateTemplate(id);
  });
}
