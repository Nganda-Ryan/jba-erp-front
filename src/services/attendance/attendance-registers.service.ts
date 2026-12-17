import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  TeamRegisterQueryDto,
  TeamRegisterResponseDto,
  TeamRegisterValidationDto,
  ValidateTeamRegisterBodyDto,
} from "@/types/dto/attendance/attendance-registers.dto";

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
