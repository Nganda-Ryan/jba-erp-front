import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CreateScheduleProfileBodyDto,
  PatchScheduleProfileBodyDto,
  ScheduleProfileDto,
} from "@/types/dto/organization/schedule-profile.dto";

export async function getScheduleProfiles(): Promise<ScheduleProfileDto[]> {
  const { data } = await apiPrivate.get<ScheduleProfileDto[]>(
    "api/v1/schedule-profiles",
  );
  return Array.isArray(data) ? data : [];
}

export async function getScheduleProfile(
  id: string,
): Promise<ScheduleProfileDto> {
  const { data } = await apiPrivate.get<ScheduleProfileDto>(
    `api/v1/schedule-profiles/${id}`,
  );
  return data;
}

export async function getMyScheduleProfile(): Promise<ScheduleProfileDto> {
  const { data } = await apiPrivate.get<ScheduleProfileDto>(
    "api/v1/me/schedule-profile",
  );
  return data;
}

export async function postScheduleProfile(
  body: CreateScheduleProfileBodyDto,
): Promise<ScheduleProfileDto> {
  const { data } = await apiPrivate.post<ScheduleProfileDto>(
    "api/v1/schedule-profiles",
    body,
  );
  return data;
}

export async function patchScheduleProfile(
  id: string,
  body: PatchScheduleProfileBodyDto,
): Promise<ScheduleProfileDto> {
  const { data } = await apiPrivate.patch<ScheduleProfileDto>(
    `api/v1/schedule-profiles/${id}`,
    body,
  );
  return data;
}

export async function deleteScheduleProfile(
  id: string,
): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(
    `api/v1/schedule-profiles/${id}`,
  );
  return data ?? { id };
}

export const scheduleProfilesService = {
  findAll: getScheduleProfiles,
  findOne: getScheduleProfile,
  create: postScheduleProfile,
  update: patchScheduleProfile,
  remove: deleteScheduleProfile,
};
