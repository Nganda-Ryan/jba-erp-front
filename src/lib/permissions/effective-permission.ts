import { isSamePermissionCode } from "@/lib/permissions/permission-code";

export type EffectivePermissionLike = {
  code: string;
  scopeType: string;
  scopeId?: string | null;
};

export function hasEffectivePermission(
  permissions: readonly EffectivePermissionLike[],
  code: string,
): boolean {
  return permissions.some((item) => isSamePermissionCode(item.code, code));
}

export function hasAnyEffectivePermission(
  permissions: readonly EffectivePermissionLike[],
  codes: readonly string[],
): boolean {
  return codes.some((code) => hasEffectivePermission(permissions, code));
}