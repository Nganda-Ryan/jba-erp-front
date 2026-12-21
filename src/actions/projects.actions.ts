"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import {
  getProject,
  getProjectMembers,
  getProjectPhaseRequirements,
  deleteProject,
  getProjects,
  patchProject,
  patchProjectPhase,
  postProject,
  putProjectGateValidation,
  putProjectMember,
  removeProjectMember,
} from "@/services/projects/projects.service";
import type { ApiResponse } from "@/types/api-response";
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
  PutProjectMemberBodyDto,
} from "@/types/dto/projects/projects.dto";

export async function findProjectsAction(
  query?: ProjectListQueryDto,
): Promise<ApiResponse<ProjectListResponseDto>> {
  return handleApi(() => getProjects(query));
}

export async function findProjectAction(
  projectId: string,
): Promise<ApiResponse<ProjectDto>> {
  return handleApi(() => getProject(projectId));
}

export async function findProjectMembersAction(
  projectId: string,
): Promise<ApiResponse<ProjectMemberDto[]>> {
  return handleApi(() => getProjectMembers(projectId));
}

export async function createProjectAction(
  body: CreateProjectBodyDto,
): Promise<ApiResponse<ProjectDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.projectsWrite);
    return postProject(body);
  });
}

export async function updateProjectAction(
  projectId: string,
  body: PatchProjectBodyDto,
): Promise<ApiResponse<ProjectDto>> {
  return handleApi(() => patchProject(projectId, body));
}

export async function deleteProjectAction(
  projectId: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(() => deleteProject(projectId));
}

export async function upsertProjectMemberAction(
  projectId: string,
  userId: string,
  body: PutProjectMemberBodyDto,
): Promise<ApiResponse<ProjectMemberDto>> {
  return handleApi(() => putProjectMember(projectId, userId, body));
}

export async function removeProjectMemberAction(
  projectId: string,
  userId: string,
): Promise<ApiResponse<{ projectId: string; userId: string }>> {
  return handleApi(() => removeProjectMember(projectId, userId));
}

export async function findProjectPhaseRequirementsAction(
  projectId: string,
  targetPhase?: ProjectPhaseRequirementsDto["targetPhase"],
): Promise<ApiResponse<ProjectPhaseRequirementsDto>> {
  return handleApi(() => getProjectPhaseRequirements(projectId, targetPhase));
}

export async function changeProjectPhaseAction(
  projectId: string,
  body: ProjectPhaseChangeBodyDto,
): Promise<ApiResponse<ProjectPhaseChangeDto>> {
  return handleApi(() => patchProjectPhase(projectId, body));
}

export async function validateProjectGateAction(
  projectId: string,
  gateType: string,
): Promise<ApiResponse<ProjectGateDto>> {
  return handleApi(() => putProjectGateValidation(projectId, gateType));
}