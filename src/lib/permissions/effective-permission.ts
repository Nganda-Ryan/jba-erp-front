import { isSamePermissionCode } from "@/lib/permissions/permission-code";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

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

/** Matches core-api pole documents: lead, or global / pole-scoped `poles.write`. */
export function canManagePoleDocuments(
  permissions: readonly EffectivePermissionLike[],
  pole: { id: string; leadUserId: string | null },
  sessionUserId: string | null | undefined,
): boolean {
  if (sessionUserId && sessionUserId === pole.leadUserId) return true;
  return permissions.some(
    (item) =>
      isSamePermissionCode(item.code, CATALOG_PERMISSION.polesWrite) &&
      (item.scopeType === "global" ||
        (item.scopeType === "competency_pole" && item.scopeId === pole.id)),
  );
}

/** Matches core-api `canManageProject`: PM or global / project-scoped `projects.write`. */
export function canManageProjectPermission(
  permissions: readonly EffectivePermissionLike[],
  project: { id: string; pmUserId: string },
  sessionUserId: string | null | undefined,
): boolean {
  if (sessionUserId && sessionUserId === project.pmUserId) return true;
  return permissions.some(
    (item) =>
      isSamePermissionCode(item.code, CATALOG_PERMISSION.projectsWrite) &&
      (item.scopeType === "global" ||
        (item.scopeType === "project" && item.scopeId === project.id)),
  );
}