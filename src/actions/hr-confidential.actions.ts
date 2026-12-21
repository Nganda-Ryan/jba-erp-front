"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import {
  requireAnyCatalogPermissionForAction,
  requireCatalogPermissionForAction,
} from "@/lib/rbac/require-catalog-permission-action";
import { getHrConfidentialForUser, getHrConfidentialSelf } from "@/services/hr/confidential.service";
import type { ApiResponse } from "@/types/api-response";
import type { HrConfidentialSelfDto } from "@/services/hr/confidential.service";

export async function getHrConfidentialSelfAction(): Promise<ApiResponse<HrConfidentialSelfDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.hrRead);
    return getHrConfidentialSelf();
  });
}

export async function getHrConfidentialForUserAction(
  userId: string,
): Promise<ApiResponse<HrConfidentialSelfDto>> {
  return handleApi(async () => {
    await requireAnyCatalogPermissionForAction([
      CATALOG_PERMISSION.salaryRead,
      CATALOG_PERMISSION.hrRead,
    ]);
    return getHrConfidentialForUser(userId);
  });
}