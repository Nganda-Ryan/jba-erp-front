"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  getPunchChallengeStatus,
  postPunchChallenge,
} from "@/services/attendance/punch.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  PunchChallengeDto,
  PunchChallengeStatusDto,
} from "@/types/dto/attendance/punch.dto";

export async function issuePunchChallengeAction(): Promise<ApiResponse<PunchChallengeDto>> {
  return handleApi(() => postPunchChallenge());
}

export async function getPunchChallengeStatusAction(): Promise<
  ApiResponse<PunchChallengeStatusDto>
> {
  return handleApi(() => getPunchChallengeStatus());
}
