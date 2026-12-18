import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  ProjectGateDto,
  ProjectPhaseChangeBodyDto,
  ProjectPhaseChangeDto,
  ProjectPhaseRequirementsDto,
} from "@/types/dto/projects/project-gates.dto";
import type {
  CreateProjectBodyDto,
  PatchProjectBodyDto,
  ProjectDto,
  ProjectListQueryDto,
  ProjectListResponseDto,
  ProjectMemberDto,
  ProjectPhaseDto,
  PutProjectMemberBodyDto,
} from "@/types/dto/projects/projects.dto";

export async function getProjects(
  query?: ProjectListQueryDto,
): Promise<ProjectListResponseDto> {
  const { data } = await apiPrivate.get<ProjectListResponseDto>("api/v1/projects", {
    params: {
      page: query?.page,
      limit: query?.limit,
      order: query?.order,
      orderBy: query?.orderBy,
      q: query?.q,
      type: query?.type,
      healthStatus: query?.healthStatus,
      pmUserId: query?.pmUserId,
      clientId: query?.clientId,
      mine: query?.mine ? "true" : undefined,
    },
  });
  return data;
}

export async function getProject(id: string): Promise<ProjectDto> {
  const { data } = await apiPrivate.get<ProjectDto>(`api/v1/projects/${id}`);
  return data;
}

export async function postProject(body: CreateProjectBodyDto): Promise<ProjectDto> {
  const { data } = await apiPrivate.post<ProjectDto>("api/v1/projects", body);
  return data;
}

export async function patchProject(
  id: string,
  body: PatchProjectBodyDto,
): Promise<ProjectDto> {
  const { data } = await apiPrivate.patch<ProjectDto>(`api/v1/projects/${id}`, body);
  return data;
}

export async function deleteProject(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(`api/v1/projects/${id}`);
  return data;
}

export async function getProjectMembers(projectId: string): Promise<ProjectMemberDto[]> {
  const { data } = await apiPrivate.get<ProjectMemberDto[]>(
    `api/v1/projects/${projectId}/members`,
  );
  return data;
}

export async function putProjectMember(
  projectId: string,
  userId: string,
  body: PutProjectMemberBodyDto,
): Promise<ProjectMemberDto> {
  const { data } = await apiPrivate.put<ProjectMemberDto>(
    `api/v1/projects/${projectId}/members/${userId}`,
    body,
  );
  return data;
}

export async function removeProjectMember(
  projectId: string,
  userId: string,
): Promise<{ projectId: string; userId: string }> {
  const { data } = await apiPrivate.delete<{ projectId: string; userId: string }>(
    `api/v1/projects/${projectId}/members/${userId}`,
  );
  return data;
}

export async function getProjectPhaseRequirements(
  projectId: string,
  targetPhase?: ProjectPhaseDto,
): Promise<ProjectPhaseRequirementsDto> {
  const { data } = await apiPrivate.get<ProjectPhaseRequirementsDto>(
    `api/v1/projects/${projectId}/phase/requirements`,
    { params: targetPhase ? { targetPhase } : undefined },
  );
  return data;
}

export async function patchProjectPhase(
  projectId: string,
  body: ProjectPhaseChangeBodyDto,
): Promise<ProjectPhaseChangeDto> {
  const { data } = await apiPrivate.patch<ProjectPhaseChangeDto>(
    `api/v1/projects/${projectId}/phase`,
    body,
  );
  return data;
}

export async function putProjectGateValidation(
  projectId: string,
  gateType: string,
  formData?: FormData,
): Promise<ProjectGateDto> {
  const { data } = await apiPrivate.put<ProjectGateDto>(
    `api/v1/projects/${projectId}/gates/${gateType}/validation`,
    formData ?? new FormData(),
  );
  return data;
}