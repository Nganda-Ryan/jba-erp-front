import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  PunchChallengeDto,
  PunchChallengeStatusDto,
} from "@/types/dto/attendance/punch.dto";

export async function postPunchChallenge(): Promise<PunchChallengeDto> {
  const { data } = await apiPrivate.post<PunchChallengeDto>(
    "api/v1/attendance/punch-challenge",
  );
  return data;
}

export async function getPunchChallengeStatus(): Promise<PunchChallengeStatusDto> {
  const { data } = await apiPrivate.get<PunchChallengeStatusDto>(
    "api/v1/attendance/punch-challenge",
  );
  return data;
}
