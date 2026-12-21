"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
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
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.attendanceKiosk);
    return postPunchChallenge();
  });
}

export async function getPunchChallengeStatusAction(): Promise<
  ApiResponse<PunchChallengeStatusDto>
> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.attendanceKiosk);
    return getPunchChallengeStatus();
  });
}
