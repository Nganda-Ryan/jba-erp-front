import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type { PermissionCatalogResponseDto } from "@/types/dto/permissions/permission-catalog.dto";

export async function getPermissionCatalog(): Promise<PermissionCatalogResponseDto> {
  const { data } = await apiPrivate.get<PermissionCatalogResponseDto>(
    "api/v1/permissions",
  );
  return data;
}