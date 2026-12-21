import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import { isSamePermissionCode } from "@/lib/permissions/permission-code";
import { PERMISSION_LEAVE_REQUESTS_READ } from "@/lib/permissions/request-permissions";
import { hasAnyRole } from "@/lib/rbac/access";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";
import type { RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";

export type { EffectivePermissionLike };

export type RequestHolderFlags = {
  isProjectManager: boolean;
  isPoleLead: boolean;
};

export type TimeTeamAccessSnapshot = {
  permissions: EffectivePermissionLike[];
  isProjectManager: boolean;
  isPoleLead: boolean;
  roles: string[];
  assignments: RoleAssignmentSummaryDto[];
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

/** Lecture RH de toutes les demandes (sans décider). */
export function canViewAllTeamRequests(
  permissions: readonly EffectivePermissionLike[],
): boolean {
  return hasGlobalCatalogPermission(permissions, [PERMISSION_LEAVE_REQUESTS_READ]);
}

export function isRequestInboxHolder(flags: RequestHolderFlags): boolean {
  return flags.isProjectManager || flags.isPoleLead;
}

/** Onglet Demandes : titulaire PM / lead de pôle, ou lecture globale RH. */
export function canAccessTeamRequests(
  permissions: readonly EffectivePermissionLike[],
  flags: RequestHolderFlags,
): boolean {
  if (isRequestInboxHolder(flags)) return true;
  return canViewAllTeamRequests(permissions);
}

export function canAccessTeamPresenceTab(
  permissions: readonly EffectivePermissionLike[],
): boolean {
  return hasGlobalCatalogPermission(permissions, [
    CATALOG_PERMISSION.attendanceN1Validate,
  ]);
}

/** Timesheets équipe : revue (PM / régie), suivi (lead / PMO), ou `timesheets.read`. */
export function canAccessTeamTimesheetsTab(
  assignments: readonly RoleAssignmentSummaryDto[],
  roles: readonly string[],
  isProjectManager = false,
  permissions: readonly EffectivePermissionLike[] = [],
): boolean {
  if (
    hasGlobalCatalogPermission(permissions, [CATALOG_PERMISSION.timesheetsRead])
  ) {
    return true;
  }
  return (
    isProjectManager ||
    hasAnyRole(assignments, roles, ROUTE_ACCESS.timesheetsReview) ||
    hasAnyRole(assignments, roles, ROUTE_ACCESS.timesheetsMonitoring)
  );
}

/** Au moins un onglet de `/time/team` (menu + garde de page). */
export function canAccessTimeTeamPage(
  permissions: readonly EffectivePermissionLike[],
  flags: RequestHolderFlags,
  assignments: readonly RoleAssignmentSummaryDto[] = [],
  roles: readonly string[] = [],
): boolean {
  return (
    canAccessTeamRequests(permissions, flags) ||
    canAccessTeamPresenceTab(permissions) ||
    canAccessTeamTimesheetsTab(
      assignments,
      roles,
      flags.isProjectManager,
      permissions,
    )
  );
}
