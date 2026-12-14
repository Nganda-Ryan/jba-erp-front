"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  getMyEffectivePermissions,
  type EffectivePermissionsDto,
} from "@/services/permissions/my-permissions.service";
import type { ApiResponse } from "@/types/api-response";

export async function getMyEffectivePermissionsAction(): Promise<ApiResponse<EffectivePermissionsDto>> {
  return handleApi(() => getMyEffectivePermissions());
}