import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CompetencyPoleDto,
  CompetencyPoleListQueryDto,
} from "@/types/dto/organization/departments.dto";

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

export const competencyPolesService = {
  findAll: getCompetencyPoles,
};
