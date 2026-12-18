import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  TeamAttendanceListQueryDto,
  TeamAttendanceListResponseDto,
  TeamRegisterQueryDto,
  TeamRegisterResponseDto,
  TeamRegisterValidationDto,
  ValidateTeamRegisterBodyDto,
} from "@/types/dto/attendance/attendance-registers.dto";
function normalizeTeamAttendanceList(
  payload: TeamAttendanceListResponseDto | { items?: TeamAttendanceListResponseDto["items"] },
): TeamAttendanceListResponseDto {
  const items = payload.items ?? [];
  if ("meta" in payload && payload.meta) {
    return { items, meta: payload.meta };
  }
  const total = items.length;
  return {
    items,
    meta: {
      total,
      page: 1,
      limit: Math.max(total, 1),
      totalPages: total === 0 ? 0 : 1,
      hasNextPage: false,
      hasPreviousPage: false,
    },
  };
}

export async function getTeamAttendanceList(
  query: TeamAttendanceListQueryDto,
): Promise<TeamAttendanceListResponseDto> {
  const { data } = await apiPrivate.get<TeamAttendanceListResponseDto>(
    "api/v1/attendance/team-register/lines",
    {
      params: {
        from: query.from,
        to: query.to,
        page: query.page,
        limit: query.limit,
        order: query.order,
        status: query.status,
      },
    },
  );
  return normalizeTeamAttendanceList(data);
}

export async function getTeamRegister(
  query: TeamRegisterQueryDto = {},
): Promise<TeamRegisterResponseDto> {
  const { data } = await apiPrivate.get<TeamRegisterResponseDto>(
    "api/v1/attendance/team-register",
    {
      params: {
        date: query.date,
        leadUserId: query.leadUserId,
      },
    },
  );
  return data;
}

export async function postTeamRegisterValidate(
  body: ValidateTeamRegisterBodyDto = {},
): Promise<TeamRegisterValidationDto> {
  const { data } = await apiPrivate.post<TeamRegisterValidationDto>(
    "api/v1/attendance/team-register/validate",
    body,
  );
  return data;
}
