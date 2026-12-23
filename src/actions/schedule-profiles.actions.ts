"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  deleteScheduleProfile,
  getMyScheduleProfile,
  getScheduleProfile,
  getScheduleProfiles,
  patchScheduleProfile,
  postScheduleProfile,
} from "@/services/organization/schedule-profiles.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateScheduleProfileBodyDto,
  PatchScheduleProfileBodyDto,
  ScheduleProfileDto,
} from "@/types/dto/organization/schedule-profile.dto";

export async function findAllScheduleProfilesAction(): Promise<
  ApiResponse<ScheduleProfileDto[]>
> {
  return handleApi(() => getScheduleProfiles());
}

export async function findOneScheduleProfileAction(
  id: string,
): Promise<ApiResponse<ScheduleProfileDto>> {
  return handleApi(() => getScheduleProfile(id));
}

export async function findMyScheduleProfileAction(): Promise<
  ApiResponse<ScheduleProfileDto>
> {
  return handleApi(() => getMyScheduleProfile());
}

export async function createScheduleProfileAction(
  body: CreateScheduleProfileBodyDto,
): Promise<ApiResponse<ScheduleProfileDto>> {
  return handleApi(() => postScheduleProfile(body));
}

export async function updateScheduleProfileAction(
  id: string,
  body: PatchScheduleProfileBodyDto,
): Promise<ApiResponse<ScheduleProfileDto>> {
  return handleApi(() => patchScheduleProfile(id, body));
}

export async function deleteScheduleProfileAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(() => deleteScheduleProfile(id));
}
