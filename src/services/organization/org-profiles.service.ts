import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  OrgMemberProfileDto,
  UpdateOrgMemberProfileBodyDto,
} from "@/types/dto/organization/org-member-profile.dto";
import { getScheduleProfiles as getScheduleProfilesFromService } from "@/services/organization/schedule-profiles.service";
import type { ScheduleProfileDto } from "@/types/dto/organization/schedule-profile.dto";

export async function getOrgMemberProfile(
  userId: string,
): Promise<OrgMemberProfileDto> {
  const { data } = await apiPrivate.get<OrgMemberProfileDto>(
    `api/v1/users/${userId}/profile`,
  );
  return data;
}

export async function putOrgMemberProfile(
  userId: string,
  body: UpdateOrgMemberProfileBodyDto,
): Promise<OrgMemberProfileDto> {
  const { data } = await apiPrivate.put<OrgMemberProfileDto>(
    `api/v1/users/${userId}/profile`,
    body,
  );
  return data;
}

export async function getScheduleProfiles(): Promise<ScheduleProfileDto[]> {
  return getScheduleProfilesFromService();
}