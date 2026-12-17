import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CreateProjectGateTemplateBodyDto,
  PatchProjectGateTemplateBodyDto,
  ProjectGateTemplateDto,
  ProjectGateTemplateListQueryDto,
  ProjectGateTemplateListResponseDto,
} from "@/types/dto/projects/project-gate-templates.dto";

export async function getProjectGateTemplates(
  query?: ProjectGateTemplateListQueryDto,
): Promise<ProjectGateTemplateListResponseDto> {
  const { data } = await apiPrivate.get<ProjectGateTemplateListResponseDto>(
    "api/v1/project-gate-templates",
    {
      params: {
        page: query?.page,
        limit: query?.limit,
        order: query?.order,
        orderBy: query?.orderBy,
        projectType: query?.projectType,
      },
    },
  );
  return data;
}

export async function getProjectGateTemplate(
  id: string,
): Promise<ProjectGateTemplateDto> {
  const { data } = await apiPrivate.get<ProjectGateTemplateDto>(
    `api/v1/project-gate-templates/${id}`,
  );
  return data;
}

export async function postProjectGateTemplate(
  body: CreateProjectGateTemplateBodyDto,
): Promise<ProjectGateTemplateDto> {
  const { data } = await apiPrivate.post<ProjectGateTemplateDto>(
    "api/v1/project-gate-templates",
    body,
  );
  return data;
}

export async function patchProjectGateTemplate(
  id: string,
  body: PatchProjectGateTemplateBodyDto,
): Promise<ProjectGateTemplateDto> {
  const { data } = await apiPrivate.patch<ProjectGateTemplateDto>(
    `api/v1/project-gate-templates/${id}`,
    body,
  );
  return data;
}

export async function deleteProjectGateTemplate(
  id: string,
): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(
    `api/v1/project-gate-templates/${id}`,
  );
  return data;
}
