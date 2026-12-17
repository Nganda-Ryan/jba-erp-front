import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CreateProjectGateDefinitionBodyDto,
  PatchProjectGateDefinitionBodyDto,
  ProjectGateDefinitionDto,
  ProjectGateDefinitionListQueryDto,
  ProjectGateDefinitionListResponseDto,
} from "@/types/dto/projects/project-gate-definitions.dto";

export async function getProjectGateDefinitions(
  query?: ProjectGateDefinitionListQueryDto,
): Promise<ProjectGateDefinitionListResponseDto> {
  const { data } = await apiPrivate.get<ProjectGateDefinitionListResponseDto>(
    "api/v1/project-gate-definitions",
    {
      params: {
        page: query?.page,
        limit: query?.limit,
        order: query?.order,
        orderBy: query?.orderBy,
      },
    },
  );
  return data;
}

export async function postProjectGateDefinition(
  body: CreateProjectGateDefinitionBodyDto,
): Promise<ProjectGateDefinitionDto> {
  const { data } = await apiPrivate.post<ProjectGateDefinitionDto>(
    "api/v1/project-gate-definitions",
    body,
  );
  return data;
}

export async function patchProjectGateDefinition(
  id: string,
  body: PatchProjectGateDefinitionBodyDto,
): Promise<ProjectGateDefinitionDto> {
  const { data } = await apiPrivate.patch<ProjectGateDefinitionDto>(
    `api/v1/project-gate-definitions/${id}`,
    body,
  );
  return data;
}

export async function deleteProjectGateDefinition(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(
    `api/v1/project-gate-definitions/${id}`,
  );
  return data;
}
