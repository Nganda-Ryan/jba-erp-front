import "server-only";

import { apiPrivate } from "@/lib/api/client";

export type EffectivePermissionDto = {
  code: string;
  scopeType: string;
  scopeId: string | null;
};

export type EffectivePermissionsDto = {
  permissions: EffectivePermissionDto[];
};

export async function getMyEffectivePermissions(): Promise<EffectivePermissionsDto> {
  const { data } = await apiPrivate.get<EffectivePermissionsDto>("api/v1/users/me/permissions");
  return data;
}