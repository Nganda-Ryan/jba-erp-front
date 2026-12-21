"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import {
  getOrgMemberProfile,
  getScheduleProfiles,
  putOrgMemberProfile,
} from "@/services/organization/org-profiles.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  OrgMemberProfileDto,
  UpdateOrgMemberProfileBodyDto,
} from "@/types/dto/organization/org-member-profile.dto";
import type { ScheduleProfileDto } from "@/types/dto/organization/schedule-profile.dto";

export async function findOrgMemberProfileAction(
  userId: string,
): Promise<ApiResponse<OrgMemberProfileDto>> {
  return handleApi(() => getOrgMemberProfile(userId));
}

export async function updateOrgMemberProfileAction(
  userId: string,
  body: UpdateOrgMemberProfileBodyDto,
): Promise<ApiResponse<OrgMemberProfileDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.orgProfilesWrite);
    return putOrgMemberProfile(userId, body);
  });
}

export async function findScheduleProfilesAction(): Promise<
  ApiResponse<ScheduleProfileDto[]>
> {
  return handleApi(() => getScheduleProfiles());
}