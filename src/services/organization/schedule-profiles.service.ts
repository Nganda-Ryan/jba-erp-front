import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type { ScheduleProfileDto } from "@/types/dto/organization/schedule-profiles.dto";

export async function getScheduleProfile(
  id: string,
): Promise<ScheduleProfileDto> {
  const { data } = await apiPrivate.get<ScheduleProfileDto>(
    `api/v1/schedule-profiles/${id}`,
  );
  return data;
}

export const scheduleProfilesService = {
  findOne: getScheduleProfile,
};
