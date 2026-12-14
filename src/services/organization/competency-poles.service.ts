import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CompetencyPoleDetailDto,
  CompetencyPoleDto,
  CompetencyPoleListQueryDto,
  CreateCompetencyPoleBodyDto,
  PatchCompetencyPoleBodyDto,
} from "@/types/dto/organization/competency-poles.dto";

export async function getCompetencyPoles(
  query?: CompetencyPoleListQueryDto,
): Promise<CompetencyPoleDto[]> {
  const { data } = await apiPrivate.get<CompetencyPoleDto[]>(
    "api/v1/competency-poles",
    {
      params: {
        departmentId: query?.departmentId,
      },
    },
  );
  return data;
}

export async function getCompetencyPole(id: string): Promise<CompetencyPoleDetailDto> {
  const { data } = await apiPrivate.get<CompetencyPoleDetailDto>(
    `api/v1/competency-poles/${id}`,
  );
  return data;
}

export async function postCompetencyPole(
  body: CreateCompetencyPoleBodyDto,
): Promise<CompetencyPoleDto> {
  const { data } = await apiPrivate.post<CompetencyPoleDto>(
    "api/v1/competency-poles",
    body,
  );
  return data;
}

export async function patchCompetencyPole(
  id: string,
  body: PatchCompetencyPoleBodyDto,
): Promise<CompetencyPoleDto> {
  const { data } = await apiPrivate.patch<CompetencyPoleDto>(
    `api/v1/competency-poles/${id}`,
    body,
  );
  return data;
}

export async function deleteCompetencyPole(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(
    `api/v1/competency-poles/${id}`,
  );
  return data;
}

export const competencyPolesService = {
  findAll: getCompetencyPoles,
  findOne: getCompetencyPole,
  create: postCompetencyPole,
  update: patchCompetencyPole,
  remove: deleteCompetencyPole,
};