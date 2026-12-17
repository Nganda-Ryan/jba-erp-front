"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import { getPermissionCatalog } from "@/services/permissions/permission-catalog.service";
import type { ApiResponse } from "@/types/api-response";
import type { PermissionCatalogResponseDto } from "@/types/dto/permissions/permission-catalog.dto";

export async function getPermissionCatalogAction(): Promise<
  ApiResponse<PermissionCatalogResponseDto>
> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.rolesRead);
    return getPermissionCatalog();
  });
}