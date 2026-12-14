import "server-only";

import {
  hasAnyEffectivePermission,
  hasEffectivePermission,
} from "@/lib/permissions/effective-permission";
import { getMyEffectivePermissions } from "@/services/permissions/my-permissions.service";

export class CatalogPermissionDeniedError extends Error {
  constructor(public readonly required: string) {
    super(`Permission requise : ${required}`);
    this.name = "CatalogPermissionDeniedError";
  }
}

export async function requireCatalogPermissionForAction(code: string): Promise<void> {
  const { permissions } = await getMyEffectivePermissions();
  if (!hasEffectivePermission(permissions, code)) {
    throw new CatalogPermissionDeniedError(code);
  }
}

export async function requireAnyCatalogPermissionForAction(
  codes: readonly string[],
): Promise<void> {
  const { permissions } = await getMyEffectivePermissions();
  if (!hasAnyEffectivePermission(permissions, codes)) {
    throw new CatalogPermissionDeniedError(codes.join(" | "));
  }
}