import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import { isSamePermissionCode } from "@/lib/permissions/permission-code";
import { PERMISSION_LEAVE_REQUESTS_WRITE } from "@/lib/permissions/request-permissions";

export type { EffectivePermissionLike };

export type TimeTeamAccessSnapshot = {
  permissions: EffectivePermissionLike[];
  ledUserIds: string[];
};

export function hasAnyCatalogPermission(
  held: readonly string[],
  requested: readonly string[],
): boolean {
  return held.some((code) =>
    requested.some((item) => isSamePermissionCode(code, item)),
  );
}

function isGlobalScope(scopeType: string): boolean {
  return scopeType.toLowerCase() === "global";
}

/** Permission catalogue au périmètre établissement (pas un scope département / pôle). */
export function hasGlobalCatalogPermission(
  permissions: readonly EffectivePermissionLike[],
  codes: readonly string[],
): boolean {
  return permissions.some(
    (item) =>
      isGlobalScope(item.scopeType) &&
      codes.some((code) => isSamePermissionCode(item.code, code)),
  );
}

/** Voir et traiter toutes les demandes équipe (validation catalogue globale). */
export function canViewAllTeamRequests(
  permissions: readonly EffectivePermissionLike[],
): boolean {
  return hasGlobalCatalogPermission(permissions, [PERMISSION_LEAVE_REQUESTS_WRITE]);
}

/** Onglet Demandes : droit catalogue global ou au moins un N-1 direct. */
export function canAccessTeamRequests(
  permissions: readonly EffectivePermissionLike[],
  ledUserIds: readonly string[],
): boolean {
  if (ledUserIds.length > 0) return true;
  return canViewAllTeamRequests(permissions);
}

export function canAccessTeamPresenceTab(
  permissions: readonly EffectivePermissionLike[],
): boolean {
  return hasGlobalCatalogPermission(permissions, [
    "attendance:write",
    "attendance.n1.validate",
  ]);
}

export function canAccessTeamTimesheetsTab(
  permissions: readonly EffectivePermissionLike[],
): boolean {
  return hasGlobalCatalogPermission(permissions, ["timesheets:read"]);
}

/** Au moins un onglet de `/time/team` (menu + garde de page). */
export function canAccessTimeTeamPage(
  permissions: readonly EffectivePermissionLike[],
  ledUserIds: readonly string[],
): boolean {
  return (
    canAccessTeamRequests(permissions, ledUserIds) ||
    canAccessTeamPresenceTab(permissions) ||
    canAccessTeamTimesheetsTab(permissions)
  );
}