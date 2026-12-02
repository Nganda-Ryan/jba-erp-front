"use server";

import { handleApi } from "@/lib/api/handle-api";
import { getScheduleProfile } from "@/services/organization/schedule-profiles.service";
import type { ApiResponse } from "@/types/api-response";
import type { ScheduleProfileDto } from "@/types/dto/organization/schedule-profiles.dto";

export async function findOneScheduleProfileAction(
  id: string,
): Promise<ApiResponse<ScheduleProfileDto>> {
  return handleApi(() => getScheduleProfile(id));
}
